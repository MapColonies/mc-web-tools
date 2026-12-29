import React, { useEffect, useMemo, useState } from 'react';
import { AxiosResponse } from 'axios';
import {
  Cesium3DTileset,
  CesiumColor,
  CesiumConstantProperty,
  CesiumGeojsonLayer,
  CesiumMap,
  CesiumSceneMode,
  Box,
} from '@map-colonies/react-components';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Typography,
} from '@map-colonies/react-core';
import { useBaseMaps } from '../../Hooks/useBaseMaps';
import { useQueryParams } from '../../Hooks/useQueryParams';
import { getInjectedAuth } from '../../Utils/accessToken';
import appConfig, { LAYER_MANAGER_META_MAPPING, LinkType } from '../../Utils/Config';
import Terrain from '../Terrain/Terrain';
import { getFootprintsCollection } from './utils';
import { getRecordsQueryByID, parseQueryResults } from './utils/cswQueryBuilder';
import { requestHandlerWithToken } from './utils/requestHandler';
import {
  validateIDsQuery,
  validatePositionQuery,
  validateShowExtent,
} from './utils/validateQueryParams';

import './SimpleCatalogViewer.css';

const QUERY_PARAM = {
  token: 'token',
  modelIds: 'model_ids',
  showExtent: 'show_extent',
  position: 'position',
} as const;
const OPTIONAL_PARAMS = [QUERY_PARAM.showExtent, QUERY_PARAM.position];
const EXAMPLE_QUERY = `?${QUERY_PARAM.token}=TOKEN&${QUERY_PARAM.modelIds}=ID1,ID2[&${QUERY_PARAM.showExtent}=true&${QUERY_PARAM.position}=LON,LAT,ZOOM_LEVEL]`;
const MAXIMUM_SCREEN_SPACE_ERROR = 5;
const CULL_REQUESTS_WHILE_MOVING_MULTIPLIER = 120;
interface IClientFlyToPosition {
  center: [number, number];
  zoom: number;
}

const SimpleCatalogViewer: React.FC = (): JSX.Element => {
  const [models, setModels] = useState<Record<string, unknown>[]>([]);
  const [footprints, setFootprints] = useState<Record<string, unknown>[]>([]);
  // const [isLoading, setIsLoading] = useState(true);
  const queryParams = useQueryParams();
  const baseMaps = useBaseMaps();

  let clientPosition: IClientFlyToPosition | undefined = undefined;
  let modelIds: string[] = [];
  let shouldShowExtent = false;
  let idQueried: string | null = queryParams.get(QUERY_PARAM.modelIds);
  if (idQueried == null) {
    console.error(
      `Error: ${QUERY_PARAM.modelIds} does not exists in the query params!\nA good example: "http://url?${QUERY_PARAM.modelIds}=ID1,ID2"`
    );
  } else {
    if (!validateIDsQuery(idQueried)) {
      console.error(
        `Error: ${QUERY_PARAM.modelIds} does not fit the specification!\nA good example: "http://url?${QUERY_PARAM.modelIds}=ID1,ID2"`
      );
    } else {
      modelIds = idQueried.split(',');

      // Make a unique model ids array
      modelIds = [...new Set(modelIds)];
    }
  }

  const positionQueried: string | null = queryParams.get(QUERY_PARAM.position);
  if (positionQueried != null) {
    if (!validatePositionQuery(positionQueried)) {
      console.error(
        `Error: ${QUERY_PARAM.position} does not fit the specification!\nA good example: "http://url?${QUERY_PARAM.position}=lon,lat,height"\nP.S\nThe ${QUERY_PARAM.position} param is optional`
      );
    } else {
      const parsedPosition = positionQueried.split(',');
      clientPosition = {
        center: [+parsedPosition[0], +parsedPosition[1]],
        zoom: +parsedPosition[2],
      };
    }
  }
  const userToken = queryParams.get(QUERY_PARAM.token);
  if (userToken === null) {
    console.error(
      `Error: No token was provided. The token should be as a query param with the name "${QUERY_PARAM.token}".\nA good example: "http://url?${QUERY_PARAM.token}=TOKEN"`
    );
  }

  const shouldShowExtentQueried = queryParams.get(QUERY_PARAM.showExtent);
  if (shouldShowExtentQueried != null) {
    if (!validateShowExtent(shouldShowExtentQueried)) {
      console.error(
        `Error: ${QUERY_PARAM.showExtent} parameter does not fit the specification!\nA good example: http://url?${QUERY_PARAM.showExtent}=true"`
      );
    } else {
      shouldShowExtent = JSON.parse(shouldShowExtentQueried);
    }
  }

  const missingParams = [
    ...(userToken ? [] : [QUERY_PARAM.token]),
    ...(modelIds.length > 0 ? [] : [QUERY_PARAM.modelIds]),
  ];
  const [isMissingParamsDialogOpen, setIsMissingParamsDialogOpen] = useState(
    missingParams.length > 0
  );

  const mapCenter = useMemo((): [number, number] => {
    const center = clientPosition?.center ?? JSON.parse(appConfig.mapCenter);
    return center;
  }, [positionQueried]);

  const closeMissingParamsDialog = (): void => {
    setIsMissingParamsDialogOpen(false);
  };

  useEffect(() => {
    if (modelIds.length > 2) {
      console.warn('You provided more than 2 models. This is not recommended');
    }

    if (userToken && modelIds.length > 0) {
      const cswRequestHandler = async (
        url: string,
        method: string,
        params: Record<string, unknown>
      ): Promise<AxiosResponse> =>
        requestHandlerWithToken(
          appConfig.simpleCatalogViewerTool.csw3dUrl,
          method,
          params,
          userToken
        );

      cswRequestHandler(appConfig.simpleCatalogViewerTool.csw3dUrl, 'POST', {
        data: getRecordsQueryByID(modelIds, 'http://schema.mapcolonies.com/3d'),
      })
        .then((res) => {
          let modelsResponse = parseQueryResults(res.data, 'mc:MC3DRecord');
          if (modelsResponse !== null) {
            setModels(modelsResponse);
            setFootprints(
              modelsResponse.map((model) => JSON.parse(model['mc:footprint'] as string))
            );
          }
        })
        .catch((e) => {
          console.error(e);
        });
      //   .finally(() => {
      //       setIsLoading(false);
      //   });
    }
  }, []);

  return (
    <>
      <CesiumMap
        center={mapCenter}
        zoom={clientPosition?.zoom ?? appConfig.mapZoom}
        sceneMode={CesiumSceneMode.SCENE3D}
        baseMaps={baseMaps}
        showActiveLayers={false}
        showCompass={appConfig.showCompass}
        sceneModePicker={false}
        infoBox={false}
        layerManagerMetaMapping={LAYER_MANAGER_META_MAPPING}
        auth={getInjectedAuth()}
        // className={`simpleViewer ${isLoading ? "loading" : ""}`}
      >
        {models.map((model) => {
          let links = model['mc:links'] as any;
          if (Array.isArray(links)) {
            links = links.find(
              (link) =>
                link['@_scheme'] === LinkType.THREE_D_LAYER ||
                link['@_scheme'] === LinkType.THREE_D_TILES
            );
          }
          return (
            <Cesium3DTileset
              key={model.id as string}
              maximumScreenSpaceError={MAXIMUM_SCREEN_SPACE_ERROR}
              cullRequestsWhileMovingMultiplier={CULL_REQUESTS_WHILE_MOVING_MULTIPLIER}
              preloadFlightDestinations
              preferLeaves
              skipLevelOfDetail
              // url={
              //   new CesiumResource({
              //     url: `${links["#text"]}`,
              //     queryParameters: {
              //       token: userToken
              //     }
              //   })
              // }
              url={`${links['#text']}?token=${userToken}`}
              isZoomTo={!clientPosition && model['mc:id'] === modelIds[0]}
            />
          );
        })}

        {shouldShowExtent && (
          <CesiumGeojsonLayer
            clampToGround={true}
            data={getFootprintsCollection(footprints, true)}
            onLoad={(geojsonDataSource) => {
              geojsonDataSource.entities.values.forEach((item) => {
                if (item.polyline) {
                  const color = CesiumColor.CYAN;
                  (item.polyline.width as CesiumConstantProperty).setValue(5);
                  // @ts-ignore
                  item.polyline.material = color;
                }
              });
            }}
          />
        )}
        <Terrain />
      </CesiumMap>
      <Dialog
        className="missingParamsDialog"
        open={isMissingParamsDialogOpen}
        preventOutsideDismiss
        onClose={closeMissingParamsDialog}
      >
        <DialogTitle>
          <Typography tag="span" className="missingParamsIcon">
            !
          </Typography>
          Missing query parameters
          <IconButton
            className="closeIcon mc-icon-Close"
            label="CLOSE"
            onClick={closeMissingParamsDialog}
          />
        </DialogTitle>
        <DialogContent>
          <Typography tag="p">
            Required query parameters are shown in red, while optional parameters are shown in
            orange:
          </Typography>
          <Box className="missingParamsList">
            {missingParams.map((param) => {
              return (
                <Typography tag="code" key={param} className="requiredParam">
                  {param}
                </Typography>
              );
            })}
            {OPTIONAL_PARAMS.map((param) => {
              return (
                <Typography tag="code" key={param} className="optionalParam">
                  {param}
                </Typography>
              );
            })}
          </Box>
          <Typography tag="p" className="missingParamsHint">
            Add them to the URL and reload the page. Until then the map will stay without a 3D
            model.
          </Typography>
          <Typography tag="code" className="missingParamsExample">
            {EXAMPLE_QUERY}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeMissingParamsDialog}>Close</Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default SimpleCatalogViewer;
