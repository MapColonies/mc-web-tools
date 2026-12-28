import {
  IBaseMap,
  IBaseMaps,
  InjectedAuth,
  IRasterLayer,
  LayerType,
} from '@map-colonies/react-components';
import { adaptCapabilityToWmtsOptions } from '@map-colonies/react-components/bridge';
import { withAuthQueryParameters } from './accessToken';

type Capability = NonNullable<Parameters<typeof adaptCapabilityToWmtsOptions>[0]>;

interface CatalogSource {
  type: 'CATALOG_RESOURCE';
  layer: Record<string, unknown> | null;
  capabilities: Capability | null;
}

interface ExternalSource {
  type: 'EXTERNAL';
  details: { protocol: string; name: string; url: string; extras?: Record<string, unknown> };
}

interface BasemapLayer {
  id: string;
  order: number;
  opacity: number;
  source: CatalogSource | ExternalSource;
}

interface Basemap {
  id: string;
  name: string;
  thumbnail?: { url: string };
  isCurrent: boolean;
  layers: BasemapLayer[];
}

const EXTERNAL_LAYER_TYPES: LayerType[] = ['XYZ', 'WMTS', 'WMS'];

const buildExternalLayer = (
  layer: BasemapLayer,
  { protocol, name, url, extras = {} }: ExternalSource['details']
): IRasterLayer | undefined => {
  if (!EXTERNAL_LAYER_TYPES.includes(protocol as LayerType)) {
    return undefined;
  }
  return {
    id: layer.id,
    type: protocol as LayerType,
    opacity: layer.opacity,
    zIndex: layer.order,
    noAuth: true,
    layerRecord: { productName: name },
    options: { ...extras, url } as IRasterLayer['options'],
  };
};

const buildCatalogLayer = (
  layer: BasemapLayer,
  { layer: record, capabilities }: CatalogSource
): IRasterLayer | undefined => {
  if (!record || !capabilities) {
    return undefined;
  }
  try {
    return {
      id: layer.id,
      type: 'WMTS',
      opacity: layer.opacity,
      zIndex: layer.order,
      layerRecord: record,
      options: adaptCapabilityToWmtsOptions(capabilities),
    };
  } catch (error) {
    console.error(`Basemap layer "${layer.id}" has unusable WMTS capabilities`, error);
    return undefined;
  }
};

const buildRasterLayer = (layer: BasemapLayer): IRasterLayer | undefined =>
  layer.source.type === 'EXTERNAL'
    ? buildExternalLayer(layer, layer.source.details)
    : buildCatalogLayer(layer, layer.source);

export const toIBaseMaps = (basemaps: Basemap[], auth?: InjectedAuth): IBaseMaps => {
  const hasCurrent = basemaps.some((basemap) => basemap.isCurrent);
  return {
    maps: basemaps.map(
      (basemap, idx): IBaseMap => ({
        id: basemap.id,
        title: basemap.name,
        thumbnail: basemap.thumbnail?.url
          ? withAuthQueryParameters(basemap.thumbnail.url, auth)
          : undefined,
        isCurrent: hasCurrent ? basemap.isCurrent : idx === 0,
        baseRasterLayers: [...basemap.layers]
          .sort((a, b) => a.order - b.order)
          .map(buildRasterLayer)
          .filter((layer): layer is IRasterLayer => layer !== undefined),
      })
    ),
  };
};

/** Appends `/basemaps` to the path, keeping any query string of the base URL. */
export const buildBasemapsUrl = (baseUrl: string): string => {
  const url = new URL(baseUrl, window.location.origin);
  url.pathname = `${url.pathname.replace(/\/+$/, '')}/basemaps`;
  return url.toString();
};

export const fetchBaseMaps = async (baseUrl: string, auth?: InjectedAuth): Promise<IBaseMaps> => {
  const response = await fetch(withAuthQueryParameters(buildBasemapsUrl(baseUrl), auth), {
    headers: { Accept: 'application/json', ...auth?.headers },
  });
  if (!response.ok) {
    throw new Error(`basemap-management responded ${response.status} ${response.statusText}`);
  }
  return toIBaseMaps((await response.json()) as Basemap[], auth);
};
