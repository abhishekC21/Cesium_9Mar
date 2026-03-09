import * as Cesium from "cesium";

export type ModelOption = {
  text: string;
  url: string;
  height: number;
  checkBasis?: boolean;
};

export type SavedRoute = {
  name: string;
  positions: Cesium.Cartesian3[];
  coordinatesSummary: string;
  travelMode: "air" | "ground" | "person";
};

export type RouteAssignment = {
  routeName: string;
  speedMps: number;
};

export type VehicleRouteRuntime = {
  routeName: string;
  speedKmh: number;
  etaLabel: string;
  remainingDistanceMeters: number;
  progressRatio: number;
  hasArrived: boolean;
};

export type MapStyleId =
  | "darker"
  | "winter"
  | "base"
  | "light"
  | "satellite"
  | "street"
  | "terrain3d"
  | "photorealistic"
  | "tilemesh"
  | "obstruction3d"
  | "mountainRoads"
  | "personTerrain"
  | "personExplorer";

export type InspectionInfo = {
  kind: "Building" | "Mountain/Terrain";
  center: Cesium.Cartesian3;
  latitude: number;
  longitude: number;
  height: number;
  length: number;
  breadth: number;
};

export type VehicleOption = {
  name: string;
  lat: number;
  lon: number;
  height: number;
  label: string;
};

export type MapStyleOption = {
  id: MapStyleId;
  label: string;
};

export type DirectionOption = {
  key: string;
  heading: number;
};
