import { MutableRefObject, useEffect } from "react";
import * as Cesium from "cesium";
import { focusEntity } from "../utils/cameraHelpers";
import { setPersonFirstPersonCamera } from "../managers/CameraController";

type Params = {
  viewerRef: MutableRefObject<Cesium.Viewer | null>;
  selectedPersonName: string;
  isPersonViewEnabled: boolean;
};

export const usePersonCameraController = ({
  viewerRef,
  selectedPersonName,
  isPersonViewEnabled,
}: Params) => {
  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer) {
      return;
    }

    const onTick = (clock: Cesium.Clock) => {
      if (!isPersonViewEnabled) {
        return;
      }
      const personEntity = viewer.entities.values.find((entity) => entity.name === selectedPersonName);
      if (!personEntity) {
        return;
      }
      // Keep camera anchored at character head to simulate first-person walk view.
      setPersonFirstPersonCamera(viewer, personEntity, clock.currentTime);
    };

    viewer.clock.onTick.addEventListener(onTick);
    return () => {
      viewer.clock.onTick.removeEventListener(onTick);
    };
  }, [isPersonViewEnabled, selectedPersonName, viewerRef]);

  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer) {
      return;
    }
    if (isPersonViewEnabled) {
      return;
    }
    focusEntity(viewer, selectedPersonName, new Cesium.HeadingPitchRange(0, Cesium.Math.toRadians(-20), 80));
  }, [isPersonViewEnabled, selectedPersonName, viewerRef]);
};
