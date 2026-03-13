import { Dispatch, MutableRefObject, SetStateAction, useEffect } from "react";
import * as Cesium from "cesium";
import {
  AIRCRAFT_CLIMB_RATE_METERS_PER_SECOND,
  AIRCRAFT_DESCENT_RATE_METERS_PER_SECOND,
  AIRCRAFT_ROUTE_HEADING_OFFSET_DEG,
  AIRCRAFT_ROUTE_PITCH_DEG,
  AIRCRAFT_ROUTE_ROLL_DEG,
  AIRCRAFT_ROUTE_SPEED_METERS_PER_SECOND,
  AIRCRAFT_TERRAIN_CLEARANCE_METERS,
  AIRCRAFT_TERRAIN_LOOKAHEAD_METERS,
  AIRCRAFT_WAVE_AMPLITUDE_METERS,
  AIRCRAFT_WAVE_CYCLE_METERS,
  AIRCRAFT_WAVE_FLAT_BAND,
  DRONE_ROUTE_SPEED_METERS_PER_SECOND,
  GROUND_ROUTE_HEADING_OFFSET_DEG,
  GROUND_ROUTE_PITCH_DEG,
  GROUND_ROUTE_ROLL_DEG,
  OBSTRUCTION_AIRCRAFT_MIN_ABOVE_LINE_METERS,
  OBSTRUCTION_AIRCRAFT_WAVE_AMPLITUDE_METERS,
  OBSTRUCTION_AIRCRAFT_WAVE_CYCLE_METERS,
  OBSTRUCTION_AIRCRAFT_WAVE_FLAT_BAND,
  OBSTRUCTION_PERSON_HEADING_DEG,
} from "../constants/appConfig";
import { RouteAssignment, SavedRoute, VehicleRouteRuntime } from "../types/appTypes";
import { setDriverCameraView, setDroneCameraView, setPilotCameraView } from "../utils/cameraHelpers";

type Params = {
  viewerRef: MutableRefObject<Cesium.Viewer | null>;
  routeAssignments: Record<string, RouteAssignment>;
  savedRoutes: SavedRoute[];
  activeStyle: string;
  routeProgressRef: MutableRefObject<Record<string, number>>;
  aircraftAltitudeRef: MutableRefObject<Record<string, number>>;
  lastTickTimeRef: MutableRefObject<Cesium.JulianDate | null>;
  isDriverViewEnabledRef: MutableRefObject<boolean>;
  isPilotViewEnabledRef: MutableRefObject<boolean>;
  isDroneViewEnabledRef: MutableRefObject<boolean>;
  selectedGroundVehicleNameRef: MutableRefObject<string>;
  selectedAircraftNameRef: MutableRefObject<string>;
  selectedDroneNameRef: MutableRefObject<string>;
  setVehicleRouteRuntime: Dispatch<SetStateAction<Record<string, VehicleRouteRuntime>>>;
};

<<<<<<< HEAD
const clamp01 = (value: number) => Math.max(0, Math.min(1, value));

const getAdaptiveGroundSpeedMultiplier = (
  points: Cesium.Cartesian3[],
  cumulative: number[],
  distanceMeters: number,
) => {
  if (points.length < 3 || cumulative.length < 2) {
    return 1;
  }

  let segmentIndex = 1;
  while (segmentIndex < cumulative.length && cumulative[segmentIndex] < distanceMeters) {
    segmentIndex += 1;
  }

  const startIndex = Math.max(0, segmentIndex - 1);
  const midIndex = Math.min(segmentIndex, points.length - 1);
  const endIndex = Math.min(segmentIndex + 1, points.length - 1);

  const segmentA = Cesium.Cartesian3.subtract(points[midIndex], points[startIndex], new Cesium.Cartesian3());
  const segmentB = Cesium.Cartesian3.subtract(points[endIndex], points[midIndex], new Cesium.Cartesian3());
  if (Cesium.Cartesian3.magnitudeSquared(segmentA) < 1e-6 || Cesium.Cartesian3.magnitudeSquared(segmentB) < 1e-6) {
    return 1;
  }

  Cesium.Cartesian3.normalize(segmentA, segmentA);
  Cesium.Cartesian3.normalize(segmentB, segmentB);
  const dot = Cesium.Math.clamp(Cesium.Cartesian3.dot(segmentA, segmentB), -1, 1);
  const turnAngle = Math.acos(dot);

  const startCarto = Cesium.Cartographic.fromCartesian(points[startIndex]);
  const midCarto = Cesium.Cartographic.fromCartesian(points[midIndex]);
  const heightDelta = Math.abs((midCarto.height ?? 0) - (startCarto.height ?? 0));
  const segmentDistance = Cesium.Cartesian3.distance(points[startIndex], points[midIndex]);
  const horizontalDistance = Math.sqrt(Math.max(segmentDistance * segmentDistance - heightDelta * heightDelta, 0));
  const slopeRatio = horizontalDistance > 0 ? heightDelta / horizontalDistance : 0;

  const turnPenalty = clamp01(turnAngle / Cesium.Math.toRadians(80)) * 0.35;
  const slopePenalty = clamp01(slopeRatio * 6) * 0.3;
  const multiplier = 1 - turnPenalty - slopePenalty;

  return Cesium.Math.clamp(multiplier, 0.35, 1);
};

=======
>>>>>>> 13dea999a689e16ed460519c1d2b427bb2bee168
export const useRouteAnimationEffect = ({
  viewerRef,
  routeAssignments,
  savedRoutes,
  activeStyle,
  routeProgressRef,
  aircraftAltitudeRef,
  lastTickTimeRef,
  isDriverViewEnabledRef,
  isPilotViewEnabledRef,
  isDroneViewEnabledRef,
  selectedGroundVehicleNameRef,
  selectedAircraftNameRef,
  selectedDroneNameRef,
  setVehicleRouteRuntime,
}: Params) => {
  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer) {
      return;
    }

    const assignmentEntries = Object.entries(routeAssignments);
    if (assignmentEntries.length === 0) {
      lastTickTimeRef.current = null;
      setVehicleRouteRuntime({});
      return;
    }

    const attachAnimation = async () => {
      const routeDataByName = new Map<string, { points: Cesium.Cartesian3[]; cumulative: number[]; totalDistance: number }>();

      for (const route of savedRoutes) {
        if (route.positions.length < 2) {
          continue;
        }

        const points = route.positions;

        const cumulative = [0];
        for (let i = 1; i < points.length; i += 1) {
          const segmentDistance = Cesium.Cartesian3.distance(points[i - 1], points[i]);
          cumulative.push(cumulative[cumulative.length - 1] + segmentDistance);
        }
        routeDataByName.set(route.name, { points, cumulative, totalDistance: cumulative[cumulative.length - 1] });
      }

      const directionVector = new Cesium.Cartesian3();
      const localDirection = new Cesium.Cartesian3();
      const enuTransform = new Cesium.Matrix4();
      const inverseEnuTransform = new Cesium.Matrix4();
      let lastRuntimePublishMs = 0;

      const onTick = (clock: Cesium.Clock) => {
      if (!lastTickTimeRef.current) {
        lastTickTimeRef.current = Cesium.JulianDate.clone(clock.currentTime, new Cesium.JulianDate());
        return;
      }
      const deltaSeconds = Cesium.JulianDate.secondsDifference(clock.currentTime, lastTickTimeRef.current);
      lastTickTimeRef.current = Cesium.JulianDate.clone(clock.currentTime, new Cesium.JulianDate());
      if (deltaSeconds <= 0) {
        return;
      }

      const runtimeSnapshot: Record<string, VehicleRouteRuntime> = {};

      assignmentEntries.forEach(([vehicleName, assignment]) => {
        const routeData = routeDataByName.get(assignment.routeName);
        if (!routeData || routeData.totalDistance <= 0) {
          return;
        }
        const movingEntity = viewer.entities.values.find((entity) => entity.name === vehicleName);
        if (!movingEntity) {
          return;
        }

        const isAircraft = vehicleName.startsWith("A");
        const isGroundVehicle = vehicleName.startsWith("G");
        const isDrone = vehicleName.startsWith("D");
        const isPerson = vehicleName.startsWith("P");
        if (!isAircraft && !isGroundVehicle && !isDrone && !isPerson) {
          return;
        }
<<<<<<< HEAD
        const currentDistance = routeProgressRef.current[vehicleName] ?? 0;
        const isAdaptiveSpeedStyle = activeStyle === "base" || activeStyle === "satellite" || activeStyle === "obstruction3d";
        const adaptiveMultiplier = isGroundVehicle && isAdaptiveSpeedStyle
          ? getAdaptiveGroundSpeedMultiplier(routeData.points, routeData.cumulative, currentDistance)
          : 1;
        const routeSpeedMetersPerSecond = isAircraft
          ? AIRCRAFT_ROUTE_SPEED_METERS_PER_SECOND
          : isGroundVehicle
            ? assignment.speedMps * adaptiveMultiplier
            : isPerson
              ? assignment.speedMps
              : DRONE_ROUTE_SPEED_METERS_PER_SECOND;

=======
        const routeSpeedMetersPerSecond = isAircraft
          ? AIRCRAFT_ROUTE_SPEED_METERS_PER_SECOND
          : isGroundVehicle || isPerson
            ? assignment.speedMps
            : DRONE_ROUTE_SPEED_METERS_PER_SECOND;

        const currentDistance = routeProgressRef.current[vehicleName] ?? 0;
>>>>>>> 13dea999a689e16ed460519c1d2b427bb2bee168
        const nextDistance = isGroundVehicle || isPerson
          ? Math.min(currentDistance + deltaSeconds * routeSpeedMetersPerSecond, routeData.totalDistance)
          : (currentDistance + deltaSeconds * routeSpeedMetersPerSecond) % routeData.totalDistance;
        routeProgressRef.current[vehicleName] = nextDistance;

        let segmentIndex = 1;
        while (segmentIndex < routeData.cumulative.length && routeData.cumulative[segmentIndex] < nextDistance) {
          segmentIndex += 1;
        }

        const startIndex = Math.max(0, segmentIndex - 1);
        const segmentStart = routeData.points[startIndex];
        const segmentEnd = routeData.points[Math.min(segmentIndex, routeData.points.length - 1)];
        const segmentDistance = routeData.cumulative[Math.min(segmentIndex, routeData.cumulative.length - 1)] - routeData.cumulative[startIndex];
        const distanceInSegment = nextDistance - routeData.cumulative[startIndex];
        const t = segmentDistance > 0 ? distanceInSegment / segmentDistance : 0;
        const interpolatedPosition = Cesium.Cartesian3.lerp(segmentStart, segmentEnd, Cesium.Math.clamp(t, 0, 1), new Cesium.Cartesian3());

        let finalPosition = interpolatedPosition;
        if (isAircraft) {
          const currentCartographic = Cesium.Cartographic.fromCartesian(interpolatedPosition);
          const currentTerrainHeight = viewer.scene.globe.getHeight(new Cesium.Cartographic(currentCartographic.longitude, currentCartographic.latitude)) ?? 0;

          const lookAheadT = segmentDistance > 0
            ? Cesium.Math.clamp((distanceInSegment + AIRCRAFT_TERRAIN_LOOKAHEAD_METERS) / segmentDistance, 0, 1)
            : 1;
          const lookAheadPosition = Cesium.Cartesian3.lerp(segmentStart, segmentEnd, lookAheadT, new Cesium.Cartesian3());
          const lookAheadCartographic = Cesium.Cartographic.fromCartesian(lookAheadPosition);
          const lookAheadTerrainHeight = viewer.scene.globe.getHeight(new Cesium.Cartographic(lookAheadCartographic.longitude, lookAheadCartographic.latitude)) ?? currentTerrainHeight;

          const terrainSafeHeight = Math.max(currentTerrainHeight, lookAheadTerrainHeight) + AIRCRAFT_TERRAIN_CLEARANCE_METERS;
          const routeBaselineHeight = currentCartographic.height;
          const minAboveLineHeight = activeStyle === "obstruction3d"
            ? routeBaselineHeight + OBSTRUCTION_AIRCRAFT_MIN_ABOVE_LINE_METERS
            : routeBaselineHeight;
          const cycleDistance = Math.max(activeStyle === "obstruction3d" ? OBSTRUCTION_AIRCRAFT_WAVE_CYCLE_METERS : AIRCRAFT_WAVE_CYCLE_METERS, 1);
          const phase = ((nextDistance % cycleDistance) / cycleDistance) * Cesium.Math.TWO_PI;
          const rawWave = Math.sin(phase);
          const waveAbs = Math.abs(rawWave);
          const flatBand = activeStyle === "obstruction3d" ? OBSTRUCTION_AIRCRAFT_WAVE_FLAT_BAND : AIRCRAFT_WAVE_FLAT_BAND;
          const waveShape = waveAbs <= flatBand ? 0 : (waveAbs - flatBand) / (1 - flatBand);
          const waveOffset = activeStyle === "obstruction3d"
            ? OBSTRUCTION_AIRCRAFT_WAVE_AMPLITUDE_METERS * waveShape
            : AIRCRAFT_WAVE_AMPLITUDE_METERS * waveShape;
          const targetHeight = Math.max(minAboveLineHeight + waveOffset, terrainSafeHeight);
          const currentAircraftHeight = aircraftAltitudeRef.current[vehicleName] ?? currentCartographic.height;
          const maxClimb = AIRCRAFT_CLIMB_RATE_METERS_PER_SECOND * deltaSeconds;
          const maxDescent = AIRCRAFT_DESCENT_RATE_METERS_PER_SECOND * deltaSeconds;
          const adjustedHeight = currentAircraftHeight + Cesium.Math.clamp(targetHeight - currentAircraftHeight, -maxDescent, maxClimb);
          aircraftAltitudeRef.current[vehicleName] = adjustedHeight;
          finalPosition = Cesium.Cartesian3.fromRadians(currentCartographic.longitude, currentCartographic.latitude, adjustedHeight);
        } else if (isGroundVehicle || isPerson) {
          finalPosition = interpolatedPosition;
        }

        movingEntity.position = new Cesium.ConstantPositionProperty(finalPosition);
        const segmentDirection = Cesium.Cartesian3.subtract(segmentEnd, segmentStart, directionVector);
        if (!Cesium.Cartesian3.equalsEpsilon(segmentDirection, Cesium.Cartesian3.ZERO, 1e-6)) {
          Cesium.Cartesian3.normalize(segmentDirection, segmentDirection);
          Cesium.Transforms.eastNorthUpToFixedFrame(interpolatedPosition, undefined, enuTransform);
          Cesium.Matrix4.inverseTransformation(enuTransform, inverseEnuTransform);
          Cesium.Matrix4.multiplyByPointAsVector(inverseEnuTransform, segmentDirection, localDirection);

          const heading = Math.atan2(localDirection.x, localDirection.y);
          const horizontal = Math.sqrt(localDirection.x * localDirection.x + localDirection.y * localDirection.y);
          const pitch = Math.atan2(localDirection.z, horizontal);
          const headingForModel = isAircraft
            ? heading + Cesium.Math.toRadians(AIRCRAFT_ROUTE_HEADING_OFFSET_DEG)
            : isGroundVehicle
              ? heading + Cesium.Math.toRadians(GROUND_ROUTE_HEADING_OFFSET_DEG)
              : isPerson && activeStyle === "obstruction3d"
                ? heading + Cesium.Math.toRadians(OBSTRUCTION_PERSON_HEADING_DEG)
                : heading;
          const pitchForModel = isAircraft
            ? pitch + Cesium.Math.toRadians(AIRCRAFT_ROUTE_PITCH_DEG)
            : isGroundVehicle
              ? Cesium.Math.toRadians(GROUND_ROUTE_PITCH_DEG)
              : 0;
          const rollForModel = isAircraft ? Cesium.Math.toRadians(AIRCRAFT_ROUTE_ROLL_DEG) : isGroundVehicle ? Cesium.Math.toRadians(GROUND_ROUTE_ROLL_DEG) : 0;
          const orientation = Cesium.Transforms.headingPitchRollQuaternion(finalPosition, new Cesium.HeadingPitchRoll(headingForModel, pitchForModel, rollForModel));
          movingEntity.orientation = new Cesium.ConstantProperty(orientation);

          if (isDriverViewEnabledRef.current && isGroundVehicle && vehicleName === selectedGroundVehicleNameRef.current) {
            setDriverCameraView(viewer, movingEntity, clock.currentTime, segmentDirection);
          }
          if (isPilotViewEnabledRef.current && isAircraft && vehicleName === selectedAircraftNameRef.current) {
            setPilotCameraView(viewer, movingEntity, clock.currentTime, segmentDirection);
          }
          if (isDroneViewEnabledRef.current && isDrone && vehicleName === selectedDroneNameRef.current) {
            setDroneCameraView(viewer, movingEntity, clock.currentTime, segmentDirection);
          }
        }

        if (isGroundVehicle || isPerson) {
          const remainingDistanceMeters = Math.max(routeData.totalDistance - nextDistance, 0);
          const etaLabel = remainingDistanceMeters <= 0
            ? "Arrived"
            : new Date(Date.now() + ((remainingDistanceMeters / Math.max(routeSpeedMetersPerSecond, 0.1)) * 1000)).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
              });

          runtimeSnapshot[vehicleName] = {
            routeName: assignment.routeName,
            speedKmh: routeSpeedMetersPerSecond * 3.6,
            etaLabel,
            remainingDistanceMeters,
            progressRatio: routeData.totalDistance > 0 ? nextDistance / routeData.totalDistance : 0,
            hasArrived: remainingDistanceMeters <= 0,
          };
        }
      });

      const nowMs = Date.now();
      if (nowMs - lastRuntimePublishMs >= 250) {
        lastRuntimePublishMs = nowMs;
        setVehicleRouteRuntime(runtimeSnapshot);
      }
      };

      viewer.clock.onTick.addEventListener(onTick);
      cleanup = () => {
        viewer.clock.onTick.removeEventListener(onTick);
        lastTickTimeRef.current = null;
        setVehicleRouteRuntime({});
      };
    };

    let cleanup = () => {
      lastTickTimeRef.current = null;
      setVehicleRouteRuntime({});
    };

    void attachAnimation();

    return () => {
      cleanup();
    };
  }, [activeStyle, routeAssignments, savedRoutes, setVehicleRouteRuntime]);
};
