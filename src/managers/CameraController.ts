import * as Cesium from "cesium";
import {
  PERSON_VIEW_FORWARD_OFFSET_METERS,
  PERSON_VIEW_HEAD_OFFSET_METERS,
  PERSON_VIEW_LOOK_AHEAD_METERS,
} from "../constants/appConfig";

export const setPersonFirstPersonCamera = (
  viewer: Cesium.Viewer,
  entity: Cesium.Entity,
  time: Cesium.JulianDate,
) => {
  const position = entity.position?.getValue(time);
  const orientation = entity.orientation?.getValue(time);
  if (!position || !orientation) {
    return;
  }

  const rotation = Cesium.Matrix3.fromQuaternion(orientation, new Cesium.Matrix3());
  const forward = Cesium.Matrix3.multiplyByVector(rotation, Cesium.Cartesian3.UNIT_X, new Cesium.Cartesian3());
  const up = Cesium.Ellipsoid.WGS84.geodeticSurfaceNormal(position, new Cesium.Cartesian3());
  const forwardAlongSurface = Cesium.Cartesian3.subtract(
    forward,
    Cesium.Cartesian3.multiplyByScalar(up, Cesium.Cartesian3.dot(forward, up), new Cesium.Cartesian3()),
    new Cesium.Cartesian3(),
  );
  if (Cesium.Cartesian3.magnitudeSquared(forwardAlongSurface) <= 1e-8) {
    return;
  }
  Cesium.Cartesian3.normalize(forwardAlongSurface, forwardAlongSurface);
  Cesium.Cartesian3.normalize(up, up);

  const headPosition = Cesium.Cartesian3.add(
    position,
    Cesium.Cartesian3.multiplyByScalar(up, PERSON_VIEW_HEAD_OFFSET_METERS, new Cesium.Cartesian3()),
    new Cesium.Cartesian3(),
  );
  Cesium.Cartesian3.add(
    headPosition,
    Cesium.Cartesian3.multiplyByScalar(forwardAlongSurface, PERSON_VIEW_FORWARD_OFFSET_METERS, new Cesium.Cartesian3()),
    headPosition,
  );

  const lookTarget = Cesium.Cartesian3.add(
    headPosition,
    Cesium.Cartesian3.multiplyByScalar(forwardAlongSurface, PERSON_VIEW_LOOK_AHEAD_METERS, new Cesium.Cartesian3()),
    new Cesium.Cartesian3(),
  );
  const direction = Cesium.Cartesian3.normalize(
    Cesium.Cartesian3.subtract(lookTarget, headPosition, new Cesium.Cartesian3()),
    new Cesium.Cartesian3(),
  );

  viewer.trackedEntity = undefined;
  viewer.selectedEntity = entity;
  viewer.camera.setView({
    destination: headPosition,
    orientation: {
      direction,
      up,
    },
  });
};
