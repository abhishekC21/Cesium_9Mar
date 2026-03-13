import { LINKS } from "./constant";
import { MapStyleOption, ModelOption } from "../types/appTypes";

const sampleModelBase = LINKS.sampleModelBase;
const localGroundVehicleModelUrl = new URL("../../assets/GroundVehicle.glb", import.meta.url).href;

export const INDIA_MODEL_ORIGIN = {
  lon: 77.5946,
  lat: 12.9716,
};

export const INDIA_DRONE_VIEW = {
  lon: INDIA_MODEL_ORIGIN.lon,
  lat: INDIA_MODEL_ORIGIN.lat,
  cameraHeight: 9000,
};

export const AIRCRAFT_ROUTE_HEADING_OFFSET_DEG = 270;
export const AIRCRAFT_ROUTE_PITCH_DEG = 0;
export const AIRCRAFT_ROUTE_ROLL_DEG = 0;
export const AIRCRAFT_ROUTE_SPEED_METERS_PER_SECOND = 80;
export const DRONE_ROUTE_SPEED_METERS_PER_SECOND = 14;
export const GROUND_ROUTE_SPEED_METERS_PER_SECOND = 8;
export const AIRCRAFT_TERRAIN_CLEARANCE_METERS = 380;
export const AIRCRAFT_TERRAIN_LOOKAHEAD_METERS = 900;
export const AIRCRAFT_CLIMB_RATE_METERS_PER_SECOND = 36;
export const AIRCRAFT_DESCENT_RATE_METERS_PER_SECOND = 30;
export const AIRCRAFT_WAVE_AMPLITUDE_METERS = 240;
export const AIRCRAFT_WAVE_CYCLE_METERS = 2200;
export const AIRCRAFT_WAVE_FLAT_BAND = 0.28;
export const GROUND_ROUTE_HEADING_OFFSET_DEG = 270;
export const GROUND_ROUTE_PITCH_DEG = 0;
export const GROUND_ROUTE_ROLL_DEG = 0;
export const DRIVER_VIEW_UP_OFFSET_METERS = 1.55;
export const DRIVER_VIEW_FORWARD_OFFSET_METERS = 2.8;
export const DRIVER_VIEW_LATERAL_OFFSET_METERS = -0.35;
export const DRIVER_VIEW_LOOK_AHEAD_METERS = 65;
export const PILOT_VIEW_UP_OFFSET_METERS = 2.2;
export const PILOT_VIEW_FORWARD_OFFSET_METERS = 8.5;
export const PILOT_VIEW_LOOK_AHEAD_METERS = 180;
export const DRONE_VIEW_UP_OFFSET_METERS = 1.2;
export const DRONE_VIEW_FORWARD_OFFSET_METERS = 2.6;
export const DRONE_VIEW_LOOK_AHEAD_METERS = 90;
export const PERSON_WALK_SPEED_METERS_PER_SECOND = 1.6;
export const PERSON_VIEW_HEAD_OFFSET_METERS = 1.5;
export const PERSON_VIEW_FORWARD_OFFSET_METERS = 0.12;
export const PERSON_VIEW_LOOK_AHEAD_METERS = 6;
export const INSPECTION_RING_SAMPLES = 24;
export const INSPECTION_RADIUS_METERS = 120;

export const OBSTRUCTION_AIRCRAFT_ORIGIN = {
  lon: 77.59,
  lat: 34.06,
};

export const OBSTRUCTION_AIRCRAFT_SPAWN_ABOVE_TERRAIN_METERS = 520;
export const OBSTRUCTION_AIRCRAFT_LINE_HEIGHT_ABOVE_TERRAIN_METERS = 320;
export const OBSTRUCTION_AIRCRAFT_MIN_ABOVE_LINE_METERS = 90;
export const OBSTRUCTION_AIRCRAFT_WAVE_AMPLITUDE_METERS = 180;
export const OBSTRUCTION_AIRCRAFT_WAVE_CYCLE_METERS = 1800;
export const OBSTRUCTION_AIRCRAFT_WAVE_FLAT_BAND = 0.38;
export const OBSTRUCTION_PERSON_HEADING_DEG = 270;

export const GROUND_VEHICLE_STREET_POINTS = [
  { lon: 77.59415, lat: 12.97195 },
  { lon: 77.5946, lat: 12.9716 },
  { lon: 77.59505, lat: 12.97125 },
];

export const GROUND_VEHICLE_MOUNTAIN_ROAD_POINTS = [
  { lon: 77.5668, lat: 34.0738 },
  { lon: 77.5734, lat: 34.0696 },
  { lon: 77.5801, lat: 34.0652 },
];

export const DRONE_OFFSETS = [
  { lonOffset: -0.004, latOffset: 0.003, heightOffset: 0 },
  { lonOffset: -0.002, latOffset: 0.003, heightOffset: 15 },
  { lonOffset: 0.0, latOffset: 0.003, heightOffset: 30 },
  { lonOffset: 0.002, latOffset: 0.003, heightOffset: 45 },
  { lonOffset: 0.004, latOffset: 0.003, heightOffset: 60 },
  { lonOffset: -0.004, latOffset: 0.0, heightOffset: 10 },
  { lonOffset: -0.002, latOffset: 0.0, heightOffset: 25 },
  { lonOffset: 0.0, latOffset: 0.0, heightOffset: 40 },
  { lonOffset: 0.002, latOffset: 0.0, heightOffset: 55 },
  { lonOffset: 0.004, latOffset: 0.0, heightOffset: 20 },
  { lonOffset: -0.004, latOffset: -0.003, heightOffset: 30 },
  { lonOffset: -0.002, latOffset: -0.003, heightOffset: 45 },
  { lonOffset: 0.0, latOffset: -0.003, heightOffset: 60 },
  { lonOffset: 0.002, latOffset: -0.003, heightOffset: 15 },
  { lonOffset: 0.004, latOffset: -0.003, heightOffset: 35 },
];

export const AIRCRAFT_OFFSETS = [
  { lonOffset: -0.01, latOffset: 0.006, heightOffset: 0 },
  { lonOffset: 0.0, latOffset: 0.0, heightOffset: 80 },
  { lonOffset: 0.01, latOffset: -0.006, heightOffset: 40 },
];

export const ionToken = import.meta.env.VITE_CESIUM_ION_TOKEN?.trim();
<<<<<<< HEAD
export const roadRoutingBaseUrl =
  import.meta.env.VITE_ROAD_ROUTING_BASE_URL?.trim() || "https://router.project-osrm.org";
=======
>>>>>>> 13dea999a689e16ed460519c1d2b427bb2bee168
export const tileMeshIonAssetId = Number(import.meta.env.VITE_TILE_MESH_ASSET_ID ?? "3443919");
export const personModelUrl = import.meta.env.VITE_PERSON_MODEL_URL?.trim() || `${sampleModelBase}/CesiumMan/Cesium_Man.glb`;
export const groundVehicleModelUrl =
  import.meta.env.VITE_GROUND_VEHICLE_MODEL_URL?.trim() || localGroundVehicleModelUrl;
export const vegetationIonAssetId = Number(import.meta.env.VITE_VEGETATION_ION_ASSET_ID ?? "0");

export const mapStyleOptions: MapStyleOption[] = [
  { id: "personTerrain", label: "Person Terrain" },
  { id: "personExplorer", label: "Person Explorer" },
  { id: "darker", label: "Darker" },
  { id: "winter", label: "Winter" },
  { id: "base", label: "Base" },
  { id: "light", label: "Light" },
  { id: "satellite", label: "Satellite" },
  { id: "mountainRoads", label: "Mountain Roads" },
  { id: "street", label: "Street" },
  // { id: "terrain3d", label: "3D Terrain" },
  // { id: "photorealistic", label: "Photorealistic" },
  // { id: "tilemesh", label: "3D Tile mesh" },
  { id: "obstruction3d", label: "3D Obstruction" },
];

export const modelOptions: ModelOption[] = [
  { text: "Person 3D Model", url: personModelUrl, height: 0 },
  { text: "Aircraft", url: `${sampleModelBase}/CesiumAir/Cesium_Air.glb`, height: 5000.0 },
  { text: "Drone", url: `${sampleModelBase}/CesiumDrone/CesiumDrone.glb`, height: 150.0 },
  { text: "Ground Vehicle", url: groundVehicleModelUrl, height: 0 },
  { text: "Hot Air Balloon", url: `${sampleModelBase}/CesiumBalloon/CesiumBalloon.glb`, height: 1000.0 },
  { text: "Milk Truck", url: `${sampleModelBase}/CesiumMilkTruck/CesiumMilkTruck.glb`, height: 0 },
  { text: "Skinned Character", url: `${sampleModelBase}/CesiumMan/Cesium_Man.glb`, height: 0 },
  { text: "Unlit Box", url: `${sampleModelBase}/BoxUnlit/BoxUnlit.gltf`, height: 10.0 },
  { text: "Draco Compressed Model", url: `${sampleModelBase}/DracoCompressed/CesiumMilkTruck.gltf`, height: 0 },
  {
    text: "KTX2 Compressed Balloon",
    url: `${sampleModelBase}/CesiumBalloonKTX2/CesiumBalloonKTX2.glb`,
    height: 1000.0,
    checkBasis: true,
  },
  { text: "Instanced Box", url: `${sampleModelBase}/BoxInstanced/BoxInstanced.gltf`, height: 15 },
];
