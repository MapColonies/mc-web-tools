import { useEffect, useState } from 'react';
import { IBaseMaps } from '@map-colonies/react-components';
import appConfig from '../Utils/Config';
import { getInjectedAuth } from '../Utils/accessToken';
import { fetchBaseMaps } from '../Utils/basemaps';

const NO_BASE_MAPS: IBaseMaps = { maps: [] };

let baseMapsPromise: Promise<IBaseMaps> | undefined;

const loadBaseMaps = (): Promise<IBaseMaps> => {
  if (!appConfig.basemapManagementUrl) {
    console.error('BASEMAP_MANAGEMENT_URL is not configured - no basemaps will be shown');
    return Promise.resolve(NO_BASE_MAPS);
  }
  baseMapsPromise ??= fetchBaseMaps(appConfig.basemapManagementUrl, getInjectedAuth()).catch(
    (error) => {
      console.error('Failed to load basemaps from basemap-management', error);
      return NO_BASE_MAPS;
    }
  );
  return baseMapsPromise;
};

export const useBaseMaps = (): IBaseMaps => {
  const [baseMaps, setBaseMaps] = useState<IBaseMaps>(NO_BASE_MAPS);

  useEffect(() => {
    let isMounted = true;
    void loadBaseMaps().then((result) => {
      if (isMounted) {
        setBaseMaps(result);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  return baseMaps;
};
