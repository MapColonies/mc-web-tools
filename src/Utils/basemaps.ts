import type { Basemap } from '@map-colonies/app-shared';
import { IBaseMaps, InjectedAuth } from '@map-colonies/react-components';
import { toIBaseMaps } from '@map-colonies/react-components/bridge';
import { appendAuthQueryParameters } from './accessToken';
import { LAYER_MANAGER_META_MAPPING } from './Config';

export const buildBasemapsUrl = (baseUrl: string): string => {
  const url = new URL(baseUrl, window.location.origin);
  url.pathname = `${url.pathname.replace(/\/+$/, '')}/basemaps`;
  return url.toString();
};

export const fetchBaseMaps = async (baseUrl: string, auth?: InjectedAuth): Promise<IBaseMaps> => {
  const response = await fetch(appendAuthQueryParameters(buildBasemapsUrl(baseUrl), auth), {
    headers: { Accept: 'application/json', ...auth?.headers },
  });
  if (!response.ok) {
    throw new Error(`basemap-management responded ${response.status} ${response.statusText}`);
  }
  const basemaps = (await response.json()) as Basemap[];
  const baseMaps = toIBaseMaps(basemaps, LAYER_MANAGER_META_MAPPING, {
    resolveThumbnailUrl: (url: string): string => {
      const authorizedUrl = appendAuthQueryParameters(url, auth);
      return authorizedUrl;
    },
  });
  return baseMaps;
};
