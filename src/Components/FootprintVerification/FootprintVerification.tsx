import React from 'react';
import { CesiumMap, CesiumSceneMode } from '@map-colonies/react-components';
import appConfig, { LAYER_MANAGER_META_MAPPING } from '../../Utils/Config';

const FootprintVerification: React.FC = (): JSX.Element => {
  return (
    <CesiumMap
      style={{ height: '100%' }}
      center={JSON.parse(appConfig.mapCenter)}
      zoom={+appConfig.mapZoom}
      sceneMode={CesiumSceneMode.SCENE2D}
      baseMaps={appConfig.baseMaps}
      layerManagerMetaMapping={LAYER_MANAGER_META_MAPPING}
    />
  );
};

export default FootprintVerification;
