import React from 'react';
import {
  Cesium3DTileset,
  CesiumMap,
  CesiumSceneMode,
  TerrainianHeightTool,
  InspectorTool,
} from '@map-colonies/react-components';
import appConfig, { LAYER_MANAGER_META_MAPPING } from '../../Utils/Config';
import Terrain from '../Terrain/Terrain';

import './TerrainVerification.css';

const TerrainVerification: React.FC = (): JSX.Element => {
  return (
    <CesiumMap
      style={{ height: '95%' }}
      center={JSON.parse(appConfig.mapCenter)}
      zoom={+appConfig.mapZoom}
      sceneMode={CesiumSceneMode.SCENE3D}
      baseMaps={appConfig.baseMaps}
      layerManagerMetaMapping={LAYER_MANAGER_META_MAPPING}
    >
      <Cesium3DTileset
        url={`${appConfig.publicUrl}/assets/tileset/L16_31023/L16_31023.json`}
        isZoomTo={true}
      />
      <Terrain />
      <TerrainianHeightTool />
      <InspectorTool />
    </CesiumMap>
  );
};

export default TerrainVerification;
