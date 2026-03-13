import { MutableRefObject, useEffect } from "react";
import * as Cesium from "cesium";
import { INDIA_DRONE_VIEW, ionToken } from "../constants/appConfig";
import { InspectionInfo } from "../types/appTypes";
import { measureBuildingFromFeature, measureTerrainFootprint } from "../utils/inspectionHelpers";

type Params = {
  containerRef: MutableRefObject<HTMLDivElement | null>;
  viewerRef: MutableRefObject<Cesium.Viewer | null>;
  drawHandlerRef: MutableRefObject<Cesium.ScreenSpaceEventHandler | null>;
  cursorHandlerRef: MutableRefObject<Cesium.ScreenSpaceEventHandler | null>;
  inspectHandlerRef: MutableRefObject<Cesium.ScreenSpaceEventHandler | null>;
  selectedFeatureRef: MutableRefObject<Cesium.Cesium3DTileFeature | null>;
  selectedFeatureColorRef: MutableRefObject<Cesium.Color | null>;
  terrainHighlightRef: MutableRefObject<Cesium.Entity | null>;
  activeStyle: string;
  setLoading: (value: boolean) => void;
  setCursorCoordinates: (value: { lat: number; lon: number } | null) => void;
  setInspectionInfo: (value: InspectionInfo | null) => void;
<<<<<<< HEAD
  setDestinationCoordinates?: (value: { lat: string; lon: string }) => void;
  getActiveModelText?: () => string;
=======
>>>>>>> 13dea999a689e16ed460519c1d2b427bb2bee168
  clearInspectionHighlightInViewer: (viewer: Cesium.Viewer) => void;
};

export const useViewerBaseEffects = ({
  containerRef,
  viewerRef,
  drawHandlerRef,
  cursorHandlerRef,
  inspectHandlerRef,
  selectedFeatureRef,
  selectedFeatureColorRef,
  terrainHighlightRef,
  activeStyle,
  setLoading,
  setCursorCoordinates,
  setInspectionInfo,
<<<<<<< HEAD
  setDestinationCoordinates,
  getActiveModelText,
=======
>>>>>>> 13dea999a689e16ed460519c1d2b427bb2bee168
  clearInspectionHighlightInViewer,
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
      // Ignore teardown errors during rapid unmount/remount in dev mode.
    }
  };

  useEffect(() => {
    if (!containerRef.current) {
      return;
    }

    if (ionToken) {
      Cesium.Ion.defaultAccessToken = ionToken;
    }

    let viewer: Cesium.Viewer;
    try {
      viewer = new Cesium.Viewer(containerRef.current, {
        infoBox: false,
        selectionIndicator: false,
        shadows: true,
        shouldAnimate: true,
        baseLayerPicker: false,
        scene3DOnly: true,
        timeline: false,
        animation: false,
        sceneModePicker: false,
        geocoder: false,
        baseLayer: false,
      });
    } catch (error) {
      console.error("Failed to initialize Cesium Viewer", error);
      setLoading(false);
      return;
    }

    viewer.scene.globe.baseColor = Cesium.Color.DARKSLATEGRAY;
    viewer.scene.skyAtmosphere.show = true;
    viewer.scene.globe.enableLighting = true;
    viewer.shadows = true;
    viewer.scene.screenSpaceCameraController.minimumZoomDistance = 1;
    viewer.scene.screenSpaceCameraController.enableCollisionDetection = false;
    viewer.camera.setView({
      destination: Cesium.Cartesian3.fromDegrees(INDIA_DRONE_VIEW.lon, INDIA_DRONE_VIEW.lat, INDIA_DRONE_VIEW.cameraHeight),
    });

    viewerRef.current = viewer;

    return () => {
      safeDestroyHandler(drawHandlerRef.current);
      drawHandlerRef.current = null;
      safeDestroyHandler(cursorHandlerRef.current);
      cursorHandlerRef.current = null;
      safeDestroyHandler(inspectHandlerRef.current);
      inspectHandlerRef.current = null;
      try {
        if (!viewer.isDestroyed()) {
          viewer.destroy();
        }
      } catch {
        // Ignore teardown errors during rapid unmount/remount in dev mode.
      }
      viewerRef.current = null;
    };
  }, [containerRef, viewerRef, drawHandlerRef, cursorHandlerRef, inspectHandlerRef, setLoading]);

  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer) {
      return;
    }

    safeDestroyHandler(cursorHandlerRef.current);
    cursorHandlerRef.current = null;

    const handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);
    handler.setInputAction((movement: Cesium.ScreenSpaceEventHandler.MotionEvent) => {
      if (!movement.endPosition) {
        setCursorCoordinates(null);
        return;
      }

      try {
        const cartesian = viewer.camera.pickEllipsoid(movement.endPosition, viewer.scene.globe.ellipsoid);
        if (!cartesian) {
          setCursorCoordinates(null);
          return;
        }
        const cartographic = Cesium.Cartographic.fromCartesian(cartesian);
        setCursorCoordinates({
          lat: Cesium.Math.toDegrees(cartographic.latitude),
          lon: Cesium.Math.toDegrees(cartographic.longitude),
        });
      } catch {
        setCursorCoordinates(null);
      }
    }, Cesium.ScreenSpaceEventType.MOUSE_MOVE);

    cursorHandlerRef.current = handler;
    return () => {
      safeDestroyHandler(handler);
      if (cursorHandlerRef.current === handler) {
        cursorHandlerRef.current = null;
      }
    };
  }, [viewerRef, cursorHandlerRef, setCursorCoordinates]);

  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer) {
      return;
    }

    safeDestroyHandler(inspectHandlerRef.current);
    inspectHandlerRef.current = null;

    if (activeStyle !== "obstruction3d") {
      clearInspectionHighlightInViewer(viewer);
      setInspectionInfo(null);
      return;
    }

    const handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);
    handler.setInputAction((click: Cesium.ScreenSpaceEventHandler.PositionedEvent) => {
      const picked = viewer.scene.pick(click.position);
      const cartesian = viewer.scene.pickPositionSupported
        ? viewer.scene.pickPosition(click.position)
        : viewer.camera.pickEllipsoid(click.position, viewer.scene.globe.ellipsoid);

      if (!cartesian) {
        return;
      }

      clearInspectionHighlightInViewer(viewer);
      const cartographic = Cesium.Cartographic.fromCartesian(cartesian);
      const latitude = Cesium.Math.toDegrees(cartographic.latitude);
      const longitude = Cesium.Math.toDegrees(cartographic.longitude);
<<<<<<< HEAD
      if (setDestinationCoordinates && getActiveModelText?.() === "Ground Vehicle") {
        setDestinationCoordinates({
          lat: latitude.toFixed(6),
          lon: longitude.toFixed(6),
        });
      }
=======
>>>>>>> 13dea999a689e16ed460519c1d2b427bb2bee168

      if (picked instanceof Cesium.Cesium3DTileFeature) {
        selectedFeatureRef.current = picked;
        selectedFeatureColorRef.current = Cesium.Color.clone(picked.color, new Cesium.Color());
        picked.color = Cesium.Color.fromCssColorString("#ffb703");
        const dimensions = measureBuildingFromFeature(viewer, picked, cartesian);
        setInspectionInfo({ kind: "Building", center: cartesian, latitude, longitude, ...dimensions });
      } else {
        terrainHighlightRef.current = viewer.entities.add({
          position: cartesian,
          ellipsoid: {
            radii: new Cesium.Cartesian3(12, 12, 4),
            material: Cesium.Color.ORANGE.withAlpha(0.55),
            outline: true,
            outlineColor: Cesium.Color.ORANGERED,
            heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
          },
        });
        const dimensions = measureTerrainFootprint(viewer, cartographic);
        setInspectionInfo({ kind: "Mountain/Terrain", center: cartesian, latitude, longitude, ...dimensions });
      }
    }, Cesium.ScreenSpaceEventType.LEFT_CLICK);

    inspectHandlerRef.current = handler;
    return () => {
      safeDestroyHandler(handler);
      if (inspectHandlerRef.current === handler) {
        inspectHandlerRef.current = null;
      }
    };
  }, [
    activeStyle,
    viewerRef,
    inspectHandlerRef,
    selectedFeatureRef,
    selectedFeatureColorRef,
    terrainHighlightRef,
    setInspectionInfo,
<<<<<<< HEAD
    setDestinationCoordinates,
    getActiveModelText,
=======
>>>>>>> 13dea999a689e16ed460519c1d2b427bb2bee168
    clearInspectionHighlightInViewer,
  ]);
};
