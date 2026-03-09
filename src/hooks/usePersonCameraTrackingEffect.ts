import { MutableRefObject, useEffect } from "react";
import * as Cesium from "cesium";
import {
  PERSON_VIEW_FORWARD_OFFSET_METERS,
  PERSON_VIEW_HEAD_OFFSET_METERS,
  PERSON_VIEW_LOOK_AHEAD_METERS,
} from "../constants/appConfig";

type Params = {
  viewerRef: MutableRefObject<Cesium.Viewer | null>;
  personEntityRef: MutableRefObject<Cesium.Entity | null>;
  enabled: boolean;
};

export const usePersonCameraTrackingEffect = ({ viewerRef, personEntityRef, enabled }: Params) => {
  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer || !enabled) {
      return;
    }

    const onTick = (clock: Cesium.Clock) => {
      const personEntity = personEntityRef.current;
      if (!personEntity) {
        return;
      }

      const position = personEntity.position?.getValue(clock.currentTime);
      const orientation = personEntity.orientation?.getValue(clock.currentTime);
      if (!position || !orientation) {
        return;
      }

      const rotation = Cesium.Matrix3.fromQuaternion(orientation, new Cesium.Matrix3());
      const forward = Cesium.Matrix3.multiplyByVector(rotation, Cesium.Cartesian3.UNIT_X, new Cesium.Cartesian3());
      const up = Cesium.Matrix3.multiplyByVector(rotation, Cesium.Cartesian3.UNIT_Z, new Cesium.Cartesian3());

      Cesium.Cartesian3.normalize(forward, forward);
      Cesium.Cartesian3.normalize(up, up);

      const headPosition = Cesium.Cartesian3.add(
        position,
        Cesium.Cartesian3.multiplyByScalar(up, PERSON_VIEW_HEAD_OFFSET_METERS, new Cesium.Cartesian3()),
        new Cesium.Cartesian3(),
      );
      Cesium.Cartesian3.add(
        headPosition,
        Cesium.Cartesian3.multiplyByScalar(forward, PERSON_VIEW_FORWARD_OFFSET_METERS, new Cesium.Cartesian3()),
        headPosition,
      );

      const lookTarget = Cesium.Cartesian3.add(
        headPosition,
        Cesium.Cartesian3.multiplyByScalar(forward, PERSON_VIEW_LOOK_AHEAD_METERS, new Cesium.Cartesian3()),
        new Cesium.Cartesian3(),
      );
      const direction = Cesium.Cartesian3.normalize(
        Cesium.Cartesian3.subtract(lookTarget, headPosition, new Cesium.Cartesian3()),
        new Cesium.Cartesian3(),
      );

      viewer.trackedEntity = undefined;
      viewer.selectedEntity = personEntity;
      viewer.camera.setView({
        destination: headPosition,
        orientation: {
          direction,
          up,
        },
      });
    };

    viewer.clock.onTick.addEventListener(onTick);

    return () => {
      viewer.clock.onTick.removeEventListener(onTick);
    };
  }, [enabled, personEntityRef, viewerRef]);
};
