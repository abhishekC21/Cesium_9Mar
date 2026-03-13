import * as Cesium from "cesium";
import { MutableRefObject } from "react";
import { INSPECTION_RADIUS_METERS, INSPECTION_RING_SAMPLES } from "../constants/appConfig";

export const clearInspectionHighlight = (
  viewer: Cesium.Viewer,
  selectedFeatureRef: MutableRefObject<Cesium.Cesium3DTileFeature | null>,
  selectedFeatureColorRef: MutableRefObject<Cesium.Color | null>,
  terrainHighlightRef: MutableRefObject<Cesium.Entity | null>,
) => {
  if (selectedFeatureRef.current && selectedFeatureColorRef.current) {
    selectedFeatureRef.current.color = selectedFeatureColorRef.current;
  }
  selectedFeatureRef.current = null;
  selectedFeatureColorRef.current = null;
  if (terrainHighlightRef.current) {
    viewer.entities.remove(terrainHighlightRef.current);
    terrainHighlightRef.current = null;
  }
};

const toMetersFromDegrees = (latitudeDeg: number, lonDeltaDeg: number, latDeltaDeg: number) => {
  const latMeters = latDeltaDeg * 111320;
  const lonMeters = lonDeltaDeg * 111320 * Math.cos(Cesium.Math.toRadians(latitudeDeg));
  return {
    lengthMeters: Math.abs(latMeters),
    breadthMeters: Math.abs(lonMeters),
  };
};

const getFirstNumericProperty = (feature: Cesium.Cesium3DTileFeature, keys: string[]) => {
  for (const key of keys) {
    const value = Number(feature.getProperty(key));
    if (Number.isFinite(value)) {
      return value;
    }
  }
  return null;
};

export const measureTerrainFootprint = (viewer: Cesium.Viewer, cartographic: Cesium.Cartographic) => {
  const sampleRadiusDegLat = INSPECTION_RADIUS_METERS / 111320;
  const sampleRadiusDegLon = INSPECTION_RADIUS_METERS / (111320 * Math.max(0.2, Math.cos(cartographic.latitude)));
  const heights: number[] = [];
  const points: Array<{ lon: number; lat: number; h: number }> = [];

  for (let i = 0; i < INSPECTION_RING_SAMPLES; i += 1) {
    const angle = (i / INSPECTION_RING_SAMPLES) * Cesium.Math.TWO_PI;
    const lon = cartographic.longitude + Math.cos(angle) * sampleRadiusDegLon;
    const lat = cartographic.latitude + Math.sin(angle) * sampleRadiusDegLat;
    const h = viewer.scene.globe.getHeight(new Cesium.Cartographic(lon, lat)) ?? cartographic.height;
    heights.push(h);
    points.push({ lon, lat, h });
  }

  const baseHeight = heights.length > 0 ? Math.min(...heights) : cartographic.height;
  const prominence = Math.max(0, cartographic.height - baseHeight);
  const cutoff = cartographic.height - prominence * 0.6;
  const contour = points.filter((point) => point.h >= cutoff);

  const lonValues = contour.length > 0 ? contour.map((point) => point.lon) : points.map((point) => point.lon);
  const latValues = contour.length > 0 ? contour.map((point) => point.lat) : points.map((point) => point.lat);
  const lonSpan = Math.max(...lonValues) - Math.min(...lonValues);
  const latSpan = Math.max(...latValues) - Math.min(...latValues);
  const meters = toMetersFromDegrees(Cesium.Math.toDegrees(cartographic.latitude), lonSpan, latSpan);

  return {
    height: Math.max(prominence, 0),
    length: Math.max(meters.lengthMeters, 0),
    breadth: Math.max(meters.breadthMeters, 0),
  };
};

export const measureBuildingFromFeature = (
  viewer: Cesium.Viewer,
  feature: Cesium.Cesium3DTileFeature,
  center: Cesium.Cartesian3,
) => {
  const cartographic = Cesium.Cartographic.fromCartesian(center);
  const terrainHeights: number[] = [];
  const baseSampleRadiusMeters = 12;
  const radiusLat = baseSampleRadiusMeters / 111320;
  const radiusLon = baseSampleRadiusMeters / (111320 * Math.max(0.2, Math.cos(cartographic.latitude)));

  for (let i = 0; i < 12; i += 1) {
    const angle = (i / 12) * Cesium.Math.TWO_PI;
    const lon = cartographic.longitude + Math.cos(angle) * radiusLon;
    const lat = cartographic.latitude + Math.sin(angle) * radiusLat;
    const h = viewer.scene.globe.getHeight(new Cesium.Cartographic(lon, lat));
    if (Number.isFinite(h)) {
      terrainHeights.push(h as number);
    }
  }

  const terrainHeightAtCenter = viewer.scene.globe.getHeight(new Cesium.Cartographic(cartographic.longitude, cartographic.latitude));
  if (Number.isFinite(terrainHeightAtCenter)) {
    terrainHeights.push(terrainHeightAtCenter as number);
  }

  const baseTerrainHeight = terrainHeights.length > 0 ? Math.min(...terrainHeights) : 0;
  const topFromPick = Math.max(0, cartographic.height - baseTerrainHeight);

  const propertyHeight = getFirstNumericProperty(feature, [
    "height",
    "building:height",
    "cesium#estimatedHeight",
    "render_height",
    "roof_height",
    "measuredHeight",
    "HGT",
  ]);
  let heightFromProperty: number | null = null;
  if (propertyHeight !== null) {
    heightFromProperty = propertyHeight > 1500 && baseTerrainHeight > 0 ? propertyHeight - baseTerrainHeight : propertyHeight;
  }
  const dynamicHeight = Math.max(0, heightFromProperty !== null && heightFromProperty > 0 ? heightFromProperty : topFromPick);

  const area = getFirstNumericProperty(feature, ["area", "building:area", "footprint_area", "shape_area"]);
  const levels = getFirstNumericProperty(feature, ["building:levels", "levels", "level"]);
  const footprintFromArea = area !== null && area > 0 ? Math.sqrt(area) : null;
  const footprintFromLevels = levels !== null && levels > 0 ? levels * 2.6 : null;
  const estimatedSize = footprintFromArea ?? footprintFromLevels ?? Math.max(dynamicHeight * 0.7, 8);

  return {
    height: dynamicHeight,
    length: estimatedSize,
    breadth: Math.max(estimatedSize * 0.78, 0),
  };
};
