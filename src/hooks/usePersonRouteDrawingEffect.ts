import { MutableRefObject, useEffect } from "react";
import * as Cesium from "cesium";

type Params = {
  viewerRef: MutableRefObject<Cesium.Viewer | null>;
  drawHandlerRef: MutableRefObject<Cesium.ScreenSpaceEventHandler | null>;
  drawPositionsRef: MutableRefObject<Cesium.Cartesian3[]>;
  drawLineEntityRef: MutableRefObject<Cesium.Entity | null>;
  enabled: boolean;
  drawingSessionId: number;
  onRouteComplete: (positions: Cesium.Cartesian3[]) => void;
};

const safeDestroyHandler = (handler: Cesium.ScreenSpaceEventHandler | null) => {
  if (!handler) {
    return;
  }
  try {
    if (!handler.isDestroyed()) {
      handler.destroy();
    }
  } catch {
    // Ignore teardown races in development mode.
  }
};

export const usePersonRouteDrawingEffect = ({
  viewerRef,
  drawHandlerRef,
  drawPositionsRef,
  drawLineEntityRef,
  enabled,
  drawingSessionId,
  onRouteComplete,
}: Params) => {
  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer) {
      return;
    }

    safeDestroyHandler(drawHandlerRef.current);
    drawHandlerRef.current = null;

    if (!enabled) {
      return;
    }

    if (drawLineEntityRef.current) {
      viewer.entities.remove(drawLineEntityRef.current);
      drawLineEntityRef.current = null;
    }
    drawPositionsRef.current = [];

    const finishRoute = () => {
      if (drawPositionsRef.current.length < 2) {
        return;
      }

      if (drawLineEntityRef.current) {
        drawLineEntityRef.current.polyline = new Cesium.PolylineGraphics({
          positions: [...drawPositionsRef.current],
          width: 5,
          material: Cesium.Color.ORANGE,
          clampToGround: true,
        });
      }

      onRouteComplete([...drawPositionsRef.current]);
      safeDestroyHandler(drawHandlerRef.current);
      drawHandlerRef.current = null;
    };

    drawHandlerRef.current = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);
    drawHandlerRef.current.setInputAction((click: Cesium.ScreenSpaceEventHandler.PositionedEvent) => {
      const pickedFromDepth = viewer.scene.pickPositionSupported ? viewer.scene.pickPosition(click.position) : undefined;
      const ellipsoidPick = viewer.camera.pickEllipsoid(click.position, viewer.scene.globe.ellipsoid);
      const cartesian = pickedFromDepth ?? ellipsoidPick;
      if (!cartesian) {
        return;
      }

      const cartographic = Cesium.Cartographic.fromCartesian(cartesian);
      const groundPosition = Cesium.Cartesian3.fromRadians(cartographic.longitude, cartographic.latitude, 0);
      drawPositionsRef.current.push(groundPosition);

      if (!drawLineEntityRef.current) {
        drawLineEntityRef.current = viewer.entities.add({
          name: "Person Route",
          polyline: {
            positions: new Cesium.CallbackProperty(() => drawPositionsRef.current, false),
            width: 5,
            material: Cesium.Color.ORANGE,
            clampToGround: true,
          },
        });
      }
    }, Cesium.ScreenSpaceEventType.LEFT_CLICK);

    drawHandlerRef.current.setInputAction(() => {
      finishRoute();
    }, Cesium.ScreenSpaceEventType.RIGHT_CLICK);

    drawHandlerRef.current.setInputAction(() => {
      finishRoute();
    }, Cesium.ScreenSpaceEventType.LEFT_DOUBLE_CLICK);

    return () => {
      safeDestroyHandler(drawHandlerRef.current);
      drawHandlerRef.current = null;
    };
  }, [enabled, viewerRef, drawHandlerRef, drawPositionsRef, drawLineEntityRef, drawingSessionId, onRouteComplete]);
};
