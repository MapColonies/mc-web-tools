import React, { useEffect, useState } from 'react';
import { get } from 'lodash';
import {
  Box,
  CesiumCesiumTerrainProvider,
  CesiumEllipsoidTerrainProvider,
  CesiumResource,
  useCesiumMap,
} from '@map-colonies/react-components';
import appConfig from '../../Utils/Config';
import { getInjectedAuth } from '../../Utils/accessToken';

import './Terrain.css';

const Terrain: React.FC = () => {
  const mapViewer = useCesiumMap();
  const [missingTiles] = useState<string[]>([]);

  useEffect(() => {
    const isTerrainTileError = (e: Record<string, unknown>): boolean => {
      return (get(e, 'level') as number) > 0;
    };

    const handleTerrainError = (e: Record<string, unknown>): void => {
      if (!isTerrainTileError(e)) {
        console.error('Terrain provider error: Falling back to default terrain.', e);
        // Remove error event listener after failing once
        // @ts-ignore
        mapViewer.terrainProvider.errorEvent.removeEventListener(handleTerrainError);
        // Set default empty terrain provider
        mapViewer.terrainProvider = new CesiumEllipsoidTerrainProvider({});
      } else {
        console.error('Terrain provider error: Tile problem.', e);
      }
    };

    if (appConfig.terrainProviderUrl) {
      const auth = getInjectedAuth();
      const terrainResource = new CesiumResource({
        url: appConfig.terrainProviderUrl,
        headers: auth?.headers,
        queryParameters: auth?.queryParameters,
      });
      void CesiumCesiumTerrainProvider.fromUrl(terrainResource)
        .then((provider) => {
          mapViewer.terrainProvider = provider;
          provider.errorEvent.addEventListener(handleTerrainError);
        })
        .catch((e) => {
          console.error('Terrain provider error: Falling back to default terrain.', e);
          mapViewer.terrainProvider = new CesiumEllipsoidTerrainProvider({});
        });
    } else {
      console.error('Terrain Provider Access Error:\n\nEmpty Terrain URL');
      mapViewer.terrainProvider = new CesiumEllipsoidTerrainProvider({});
    }
  }, []);

  return (
    <Box className="Terrain">
      {missingTiles.length > 0 && (
        <Box className="Dialog">
          {missingTiles.map((tile) => (
            <Box>{tile}</Box>
          ))}
        </Box>
      )}
    </Box>
  );
};

export default Terrain;
