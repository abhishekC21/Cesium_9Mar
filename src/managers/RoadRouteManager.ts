import * as Cesium from "cesium";
import { SavedRoute } from "../types/appTypes";
import { buildRouteCoordinatesSummary, getRoadRouteDisplayName } from "./RouteManager";
import { roadRoutingBaseUrl } from "../constants/appConfig";

type LonLat = { lon: number; lat: number };

const normalizeBaseUrl = (value: string) => value.replace(/\/+$/, "");

const sampleRouteToTerrain = async (viewer: Cesium.Viewer, positions: Cesium.Cartesian3[]) => {
  const cartographics = positions.map((position) => {
    const cartographic = Cesium.Cartographic.fromCartesian(position);
    return new Cesium.Cartographic(cartographic.longitude, cartographic.latitude, 0);
  });

  if (viewer.terrainProvider instanceof Cesium.EllipsoidTerrainProvider) {
    return cartographics.map((cartographic) =>
      Cesium.Cartesian3.fromRadians(cartographic.longitude, cartographic.latitude, 0),
    );
  }

  try {
    const sampled = await Cesium.sampleTerrainMostDetailed(
      viewer.terrainProvider,
      cartographics.map((cartographic) => Cesium.Cartographic.clone(cartographic)),
    );
    return sampled.map((cartographic) =>
      Cesium.Cartesian3.fromRadians(cartographic.longitude, cartographic.latitude, cartographic.height ?? 0),
    );
  } catch {
    return cartographics.map((cartographic) =>
      Cesium.Cartesian3.fromRadians(cartographic.longitude, cartographic.latitude, 0),
    );
  }
};

export const buildRoadRoute = async (
  viewer: Cesium.Viewer,
  routeIndex: number,
  start: LonLat,
  destination: LonLat,
): Promise<SavedRoute> => {
  const baseUrl = normalizeBaseUrl(roadRoutingBaseUrl);
  const requestUrl = `${baseUrl}/route/v1/driving/${start.lon},${start.lat};${destination.lon},${destination.lat}?overview=full&geometries=geojson&steps=false`;
  const response = await fetch(requestUrl);
  if (!response.ok) {
    throw new Error(`Routing request failed (${response.status})`);
  }
  const payload = (await response.json()) as {
    routes?: Array<{ geometry?: { coordinates?: Array<[number, number]> } }>;
  };
  const coordinates = payload.routes?.[0]?.geometry?.coordinates ?? [];
  if (coordinates.length < 2) {
    throw new Error("No drivable route found.");
  }

  const rawPositions = coordinates.map(([lon, lat]) => Cesium.Cartesian3.fromDegrees(lon, lat, 0));
  const sampledPositions = await sampleRouteToTerrain(viewer, rawPositions);
  const routeName = getRoadRouteDisplayName(routeIndex);

  return {
    name: routeName,
    positions: sampledPositions,
    coordinatesSummary: buildRouteCoordinatesSummary(sampledPositions),
    travelMode: "ground",
  };
};
