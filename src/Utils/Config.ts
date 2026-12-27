import {
  IBaseMap,
  IBaseMaps,
  ILayerManagerMetaMapping,
  IRasterLayer,
  LayerType,
} from '@map-colonies/react-components';

const PUBLIC_URL = (window as any)._env_.PUBLIC_URL;
const MAP_CENTER = (window as any)._env_.MAP_CENTER;
const MAP_ZOOM = (window as any)._env_.MAP_ZOOM;
const BASE_MAPS = JSON.parse((window as any)._env_.BASE_MAPS);
const DEFAULT_TERRAIN_PROVIDER_URL = (window as any)._env_.DEFAULT_TERRAIN_PROVIDER_URL;
const APPS = JSON.parse((window as any)._env_.APPS);
const TOKEN_INJECTION_TYPE = (window as any)._env_.ACCESS_TOKEN_INJECTION_TYPE;
const TOKEN_ATTRIBUTE_NAME = (window as any)._env_.ACCESS_TOKEN_ATTRIBUTE_NAME;
const MAP_SERVICE_RASTER_URL = (window as any)._env_.MAP_SERVICE_RASTER_URL;
const CSW_RASTER_URL = (window as any)._env_.CSW_RASTER_URL;
const CSW_3D_URL = (window as any)._env_.CSW_3D_URL;

export enum LinkType {
  WMTS_BASE = 'WMTS_BASE',
  WMTS_LAYER = 'WMTS_LAYER',
  XYZ_LAYER = 'XYZ_LAYER',
  THREE_D_LAYER = '3D_LAYER',
  THREE_D_TILES = '3DTiles',
  TERRAIN_QMESH = 'TERRAIN_QMESH',
  WMTS = 'WMTS',
  WMS = 'WMS',
  WCS = 'WCS',
  THUMBNAIL_S = 'THUMBNAIL_S',
  THUMBNAIL_M = 'THUMBNAIL_M',
  THUMBNAIL_L = 'THUMBNAIL_L',
  LEGEND_DOC = 'LEGEND_DOC',
  LEGEND_IMG = 'LEGEND_IMG',
  LEGEND = 'LEGEND',
}

interface ConfiguredBaseMap extends Omit<IBaseMap, 'baseRasterLayers'> {
  baseRasteLayers: { type: string; options: Record<string, unknown>; [key: string]: unknown }[];
}

/** Converts BASE_MAPS to the react-components shape: protocol types, tiling scheme by name. */
const enrichBaseMaps = (baseMaps: { maps: ConfiguredBaseMap[] }): IBaseMaps => ({
  maps: baseMaps.maps.map(({ baseRasteLayers, ...baseMap }) => ({
    ...baseMap,
    baseRasterLayers: baseRasteLayers.map((rasterLayer) => {
      const type = rasterLayer.type.replace(/_LAYER$/, '') as LayerType;
      return {
        ...rasterLayer,
        type,
        options: { ...rasterLayer.options, ...(type === 'WMTS' && { tilingScheme: 'geographic' }) },
      } as IRasterLayer;
    }),
  })),
});

/** Same as catalog-app: layer details are read from the layer's catalog record (`layerRecord`). */
export const LAYER_MANAGER_META_MAPPING: ILayerManagerMetaMapping = {
  layer: {
    id: 'id',
    name: 'layerRecord.productName',
    footprint: 'layerRecord.footprint',
  },
  dataLayer: {
    name: 'layerRecord.featureStructure.aliasLayerName',
    fields: 'layerRecord.featureStructure.fields',
  },
};

class Config {
  public publicUrl = PUBLIC_URL || '.';
  public mapCenter = MAP_CENTER || '[34.817, 31.911]';
  public mapZoom = MAP_ZOOM || '14';
  public baseMaps = enrichBaseMaps(BASE_MAPS);
  public terrainProviderUrl = DEFAULT_TERRAIN_PROVIDER_URL;
  public apps = APPS;
  public simpleCatalogViewerTool = {
    tokenInjectionType: TOKEN_INJECTION_TYPE,
    tokenAttributeName: TOKEN_ATTRIBUTE_NAME,
    mapSericeRasterUrl: MAP_SERVICE_RASTER_URL,
    cswRasterUrl: CSW_RASTER_URL,
    csw3dUrl: CSW_3D_URL,
  };
}

const appConfig = new Config(); // Singleton

export default appConfig;
