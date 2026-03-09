import { useMemo } from "react";
import {
  AIRCRAFT_OFFSETS,
  DRONE_OFFSETS,
  GROUND_VEHICLE_MOUNTAIN_ROAD_POINTS,
  GROUND_VEHICLE_STREET_POINTS,
  INDIA_MODEL_ORIGIN,
  OBSTRUCTION_AIRCRAFT_ORIGIN,
  OBSTRUCTION_AIRCRAFT_SPAWN_ABOVE_TERRAIN_METERS,
  modelOptions,
} from "../constants/appConfig";
import { personListOptions } from "../managers/PersonModelManager";

export const useVehicleOptions = (activeStyle: string) => {
  const droneOffsets = DRONE_OFFSETS;
  const aircraftOffsets = AIRCRAFT_OFFSETS;
  const aircraftModel = modelOptions.find((option) => option.text === "Aircraft");

  const maxFormationOffset = useMemo(
    () => Math.max(...droneOffsets.map((offset) => offset.heightOffset)),
    [droneOffsets],
  );

  const droneListOptions = useMemo(
    () =>
      droneOffsets.map((offset, index) => {
        const lat = INDIA_MODEL_ORIGIN.lat + offset.latOffset;
        const lon = INDIA_MODEL_ORIGIN.lon + offset.lonOffset;
        const height = 150 + offset.heightOffset;
        return {
          name: `D${index + 1}`,
          lat,
          lon,
          height,
          label: `D${index + 1} | Lat: ${lat.toFixed(2)}, Lon: ${lon.toFixed(2)}, H: ${height}m`,
        };
      }),
    [droneOffsets],
  );

  const aircraftListOptions = useMemo(
    () =>
      aircraftOffsets.map((offset, index) => {
        const origin = activeStyle === "obstruction3d" ? OBSTRUCTION_AIRCRAFT_ORIGIN : INDIA_MODEL_ORIGIN;
        const baseHeight =
          activeStyle === "obstruction3d"
            ? OBSTRUCTION_AIRCRAFT_SPAWN_ABOVE_TERRAIN_METERS
            : aircraftModel?.height ?? 5000;
        const lat = origin.lat + offset.latOffset;
        const lon = origin.lon + offset.lonOffset;
        const height = baseHeight + offset.heightOffset;
        return {
          name: `A${index + 1}`,
          lat,
          lon,
          height,
          label: `A${index + 1} | Lat: ${lat.toFixed(2)}, Lon: ${lon.toFixed(2)}, H: ${height}m`,
        };
      }),
    [activeStyle, aircraftModel?.height, aircraftOffsets],
  );

  const groundVehicleListOptions = useMemo(
    () => {
      const vehiclePoints =
        activeStyle === "satellite" || activeStyle === "mountainRoads" || activeStyle === "obstruction3d"
          ? GROUND_VEHICLE_MOUNTAIN_ROAD_POINTS
          : GROUND_VEHICLE_STREET_POINTS;

      return vehiclePoints.map((point, index) => ({
        name: `G${index + 1}`,
        lat: point.lat,
        lon: point.lon,
        height: 0,
        label: `G${index + 1} | Lat: ${point.lat.toFixed(2)}, Lon: ${point.lon.toFixed(2)}, H: 0m`,
      }));
    },
    [activeStyle],
  );

  return {
    droneOffsets,
    aircraftOffsets,
    maxFormationOffset,
    droneListOptions,
    aircraftListOptions,
    groundVehicleListOptions,
    personListOptions,
  };
};
