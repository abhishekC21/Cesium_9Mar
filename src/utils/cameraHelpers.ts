import * as Cesium from "cesium";
import {
  DRONE_VIEW_FORWARD_OFFSET_METERS,
  DRONE_VIEW_LOOK_AHEAD_METERS,
  DRONE_VIEW_UP_OFFSET_METERS,
  DRIVER_VIEW_FORWARD_OFFSET_METERS,
  DRIVER_VIEW_LATERAL_OFFSET_METERS,
  DRIVER_VIEW_LOOK_AHEAD_METERS,
  DRIVER_VIEW_UP_OFFSET_METERS,
  PILOT_VIEW_FORWARD_OFFSET_METERS,
  PILOT_VIEW_LOOK_AHEAD_METERS,
  PILOT_VIEW_UP_OFFSET_METERS,
} from "../constants/appConfig";
import { InspectionInfo } from "../types/appTypes";

const isFiniteCartesian = (value: Cesium.Cartesian3) =>
  Number.isFinite(value.x) && Number.isFinite(value.y) && Number.isFinite(value.z);

const getSurfaceAlignedForward = (
  position: Cesium.Cartesian3,
  fallbackDirection?: Cesium.Cartesian3,
  orientation?: Cesium.Quaternion,
) => {
  const surfaceUp = Cesium.Ellipsoid.WGS84.geodeticSurfaceNormal(position, new Cesium.Cartesian3());
  let forward = new Cesium.Cartesian3();

  if (fallbackDirection && Cesium.Cartesian3.magnitudeSquared(fallbackDirection) > 1e-8) {
    forward = Cesium.Cartesian3.clone(fallbackDirection, forward);
  } else if (orientation) {
    const rotation = Cesium.Matrix3.fromQuaternion(orientation, new Cesium.Matrix3());
    Cesium.Matrix3.multiplyByVector(rotation, Cesium.Cartesian3.UNIT_X, forward);
  } else {
    Cesium.Cartesian3.cross(Cesium.Cartesian3.UNIT_Z, surfaceUp, forward);
  }

  const forwardAlongSurface = Cesium.Cartesian3.subtract(
    forward,
    Cesium.Cartesian3.multiplyByScalar(surfaceUp, Cesium.Cartesian3.dot(forward, surfaceUp), new Cesium.Cartesian3()),
    new Cesium.Cartesian3(),
  );

  if (Cesium.Cartesian3.magnitudeSquared(forwardAlongSurface) <= 1e-8) {
    Cesium.Cartesian3.cross(Cesium.Cartesian3.UNIT_Z, surfaceUp, forwardAlongSurface);
  }

  if (Cesium.Cartesian3.magnitudeSquared(forwardAlongSurface) <= 1e-8) {
    return null;
  }

  Cesium.Cartesian3.normalize(forwardAlongSurface, forwardAlongSurface);
  Cesium.Cartesian3.normalize(surfaceUp, surfaceUp);
  return { forward: forwardAlongSurface, up: surfaceUp };
};

export const focusEntity = (
  viewer: Cesium.Viewer,
  entityName: string,
  range: Cesium.HeadingPitchRange = new Cesium.HeadingPitchRange(
    Cesium.Math.toRadians(0),
    Cesium.Math.toRadians(-20),
    120,
  ),
) => {
  const targetEntity = viewer.entities.values.find((entity) => entity.name === entityName);
  if (!targetEntity) {
    return;
  }
  const dronePosition = targetEntity.position?.getValue(Cesium.JulianDate.now());
  if (!dronePosition) {
    return;
  }
  viewer.selectedEntity = targetEntity;
  viewer.trackedEntity = undefined;
  viewer.camera.viewBoundingSphere(new Cesium.BoundingSphere(dronePosition, 1), range);
  viewer.camera.lookAtTransform(Cesium.Matrix4.IDENTITY);
};

export const focusInspectionDirection = (
  viewer: Cesium.Viewer,
  inspectionInfo: InspectionInfo,
  headingDeg: number,
) => {
  const range = Cesium.Math.clamp(
    Math.max(inspectionInfo.length, inspectionInfo.breadth, inspectionInfo.height) * 4.5,
    120,
    700,
  );
  viewer.trackedEntity = undefined;
  viewer.camera.viewBoundingSphere(
    new Cesium.BoundingSphere(inspectionInfo.center, 1),
    new Cesium.HeadingPitchRange(Cesium.Math.toRadians(headingDeg), Cesium.Math.toRadians(-18), range),
  );
  viewer.camera.lookAtTransform(Cesium.Matrix4.IDENTITY);
};

const setVehicleCameraView = (
  viewer: Cesium.Viewer,
  entity: Cesium.Entity,
  time: Cesium.JulianDate,
  upOffset: number,
  forwardOffset: number,
  lookAhead: number,
  lateralOffset = 0,
  forwardDirection?: Cesium.Cartesian3,
) => {
  const position = entity.position?.getValue(time);
  if (!position) {
    return;
  }

  const up = new Cesium.Cartesian3();
  const direction = new Cesium.Cartesian3();
  const orientation = entity.orientation?.getValue(time) as Cesium.Quaternion | undefined;

  const alignedAxes = getSurfaceAlignedForward(position, forwardDirection, orientation);
  if (!alignedAxes) {
    return;
  }

  Cesium.Cartesian3.clone(alignedAxes.forward, direction);
  Cesium.Cartesian3.clone(alignedAxes.up, up);
  const right = Cesium.Cartesian3.normalize(
    Cesium.Cartesian3.cross(direction, up, new Cesium.Cartesian3()),
    new Cesium.Cartesian3(),
  );

  const eye = Cesium.Cartesian3.add(
    position,
    Cesium.Cartesian3.multiplyByScalar(direction, forwardOffset, new Cesium.Cartesian3()),
    new Cesium.Cartesian3(),
  );
  Cesium.Cartesian3.add(eye, Cesium.Cartesian3.multiplyByScalar(up, upOffset, new Cesium.Cartesian3()), eye);
  if (lateralOffset !== 0) {
    Cesium.Cartesian3.add(
      eye,
      Cesium.Cartesian3.multiplyByScalar(right, lateralOffset, new Cesium.Cartesian3()),
      eye,
    );
  }

  const lookTarget = Cesium.Cartesian3.add(
    eye,
    Cesium.Cartesian3.multiplyByScalar(direction, lookAhead, new Cesium.Cartesian3()),
    new Cesium.Cartesian3(),
  );
  const cameraDirection = Cesium.Cartesian3.normalize(
    Cesium.Cartesian3.subtract(lookTarget, eye, new Cesium.Cartesian3()),
    new Cesium.Cartesian3(),
  );

  if (!isFiniteCartesian(eye) || !isFiniteCartesian(cameraDirection) || !isFiniteCartesian(up)) {
    return;
  }

  viewer.trackedEntity = undefined;
  viewer.selectedEntity = entity;
  viewer.camera.setView({
    destination: eye,
    orientation: {
      direction: cameraDirection,
      up,
    },
  });
};

export const setDriverCameraView = (
  viewer: Cesium.Viewer,
  entity: Cesium.Entity,
  time: Cesium.JulianDate,
  forwardDirection?: Cesium.Cartesian3,
) => {
  setVehicleCameraView(
    viewer,
    entity,
    time,
    DRIVER_VIEW_UP_OFFSET_METERS,
    DRIVER_VIEW_FORWARD_OFFSET_METERS,
    DRIVER_VIEW_LOOK_AHEAD_METERS,
    DRIVER_VIEW_LATERAL_OFFSET_METERS,
    forwardDirection,
  );
};

export const setPilotCameraView = (
  viewer: Cesium.Viewer,
  entity: Cesium.Entity,
  time: Cesium.JulianDate,
  forwardDirection?: Cesium.Cartesian3,
) => {
  setVehicleCameraView(
    viewer,
    entity,
    time,
    PILOT_VIEW_UP_OFFSET_METERS,
    PILOT_VIEW_FORWARD_OFFSET_METERS,
    PILOT_VIEW_LOOK_AHEAD_METERS,
    0,
    forwardDirection,
  );
};

export const setDroneCameraView = (
  viewer: Cesium.Viewer,
  entity: Cesium.Entity,
  time: Cesium.JulianDate,
  forwardDirection?: Cesium.Cartesian3,
) => {
  setVehicleCameraView(
    viewer,
    entity,
    time,
    DRONE_VIEW_UP_OFFSET_METERS,
    DRONE_VIEW_FORWARD_OFFSET_METERS,
    DRONE_VIEW_LOOK_AHEAD_METERS,
    0,
    forwardDirection,
  );
};
