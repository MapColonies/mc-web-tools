import React from 'react';
import {
  Cesium3DTileset,
  CesiumMap,
  CesiumSceneMode,
  TerrainianHeightTool,
} from '@map-colonies/react-components';
import { useBaseMaps } from '../../Hooks/useBaseMaps';
import { getInjectedAuth } from '../../Utils/accessToken';
import appConfig, { LAYER_MANAGER_META_MAPPING } from '../../Utils/Config';
import Terrain from '../Terrain/Terrain';

import './TerrainVerification.css';

const TerrainVerification: React.FC = (): JSX.Element => {
  const baseMaps = useBaseMaps();

  return (
    <CesiumMap
      style={{ height: '95%' }}
      center={JSON.parse(appConfig.mapCenter)}
      zoom={+appConfig.mapZoom}
      sceneMode={CesiumSceneMode.SCENE3D}
      baseMaps={baseMaps}
      layerManagerMetaMapping={LAYER_MANAGER_META_MAPPING}
      showDebugger
      auth={getInjectedAuth()}
    >
      <Cesium3DTileset
        url={`${appConfig.publicUrl}/assets/tileset/L16_31023/L16_31023.json`}
        isZoomTo={true}
      />
      <Terrain />
      <TerrainianHeightTool />
    </CesiumMap>
  );
};

export default TerrainVerification;
