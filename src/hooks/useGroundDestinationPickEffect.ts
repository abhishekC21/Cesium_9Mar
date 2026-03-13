import { MutableRefObject, useEffect } from "react";
import * as Cesium from "cesium";
import { ModelOption } from "../types/appTypes";

type Params = {
  viewerRef: MutableRefObject<Cesium.Viewer | null>;
  destinationPickHandlerRef: MutableRefObject<Cesium.ScreenSpaceEventHandler | null>;
  activeModel: ModelOption;
  activeStyle: string;
  isLineDrawingEnabled: boolean;
  onDestinationPicked: (value: { lat: string; lon: string }) => void;
};

const isRoadRoutingStyle = (activeStyle: string) =>
  activeStyle === "base" || activeStyle === "satellite" || activeStyle === "obstruction3d";

export const useGroundDestinationPickEffect = ({
  viewerRef,
  destinationPickHandlerRef,
  activeModel,
  activeStyle,
  isLineDrawingEnabled,
  onDestinationPicked,
}: Params) => {
  const safeDestroyHandler = (handler: Cesium.ScreenSpaceEventHandler | null) => {
    if (!handler) {
      return;
    }
    try {
      if (!handler.isDestroyed()) {
        handler.destroy();
      }
    } catch {
      // Ignore teardown errors in development mode.
    }
  };

  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer) {
      return;
    }

    safeDestroyHandler(destinationPickHandlerRef.current);
    destinationPickHandlerRef.current = null;

    if (
      activeModel.text !== "Ground Vehicle" ||
      !isRoadRoutingStyle(activeStyle) ||
      isLineDrawingEnabled
    ) {
      return;
    }

    const handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);
    handler.setInputAction((click: Cesium.ScreenSpaceEventHandler.PositionedEvent) => {
      const depthPick = viewer.scene.pickPositionSupported ? viewer.scene.pickPosition(click.position) : undefined;
      const ray = viewer.camera.getPickRay(click.position);
      const terrainPick = ray ? viewer.scene.globe.pick(ray, viewer.scene) : undefined;
      const ellipsoidPick = viewer.camera.pickEllipsoid(click.position, viewer.scene.globe.ellipsoid);
      const cartesian = depthPick ?? terrainPick ?? ellipsoidPick;
      if (!cartesian) {
        return;
      }
      const cartographic = Cesium.Cartographic.fromCartesian(cartesian);
      onDestinationPicked({
        lat: Cesium.Math.toDegrees(cartographic.latitude).toFixed(6),
        lon: Cesium.Math.toDegrees(cartographic.longitude).toFixed(6),
      });
    }, Cesium.ScreenSpaceEventType.LEFT_CLICK);

    destinationPickHandlerRef.current = handler;
    return () => {
      safeDestroyHandler(handler);
      if (destinationPickHandlerRef.current === handler) {
        destinationPickHandlerRef.current = null;
      }
    };
  }, [
    activeModel.text,
    activeStyle,
    isLineDrawingEnabled,
    onDestinationPicked,
    viewerRef,
    destinationPickHandlerRef,
  ]);
};
