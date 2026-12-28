import React from 'react';
import { CesiumMap, CesiumSceneMode } from '@map-colonies/react-components';
import { useBaseMaps } from '../../Hooks/useBaseMaps';
import { getInjectedAuth } from '../../Utils/accessToken';
import appConfig, { LAYER_MANAGER_META_MAPPING } from '../../Utils/Config';

const FootprintVerification: React.FC = (): JSX.Element => {
  const baseMaps = useBaseMaps();

  return (
    <CesiumMap
      style={{ height: '100%' }}
      center={JSON.parse(appConfig.mapCenter)}
      zoom={+appConfig.mapZoom}
      sceneMode={CesiumSceneMode.SCENE2D}
      baseMaps={baseMaps}
      layerManagerMetaMapping={LAYER_MANAGER_META_MAPPING}
      auth={getInjectedAuth()}
    />
  );
};

export default FootprintVerification;
