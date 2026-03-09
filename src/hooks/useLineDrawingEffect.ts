import { MutableRefObject, useEffect } from "react";
import * as Cesium from "cesium";
import { ModelOption, SavedRoute, VehicleOption } from "../types/appTypes";
import { OBSTRUCTION_AIRCRAFT_LINE_HEIGHT_ABOVE_TERRAIN_METERS } from "../constants/appConfig";
import { buildRouteCoordinatesSummary, getRouteDisplayName } from "../managers/RouteManager";

type Params = {
  viewerRef: MutableRefObject<Cesium.Viewer | null>;
  drawHandlerRef: MutableRefObject<Cesium.ScreenSpaceEventHandler | null>;
  drawPositionsRef: MutableRefObject<Cesium.Cartesian3[]>;
  drawLineEntityRef: MutableRefObject<Cesium.Entity | null>;
  routeCounterRef: MutableRefObject<number>;
  selectedDroneNameRef: MutableRefObject<string>;
  selectedAircraftNameRef: MutableRefObject<string>;
  activeModel: ModelOption;
  activeStyle: string;
  isLineDrawingEnabled: boolean;
  droneListOptions: VehicleOption[];
  aircraftListOptions: VehicleOption[];
  setSavedRoutes: (value: (prev: SavedRoute[]) => SavedRoute[]) => void;
};

export const useLineDrawingEffect = ({
  viewerRef,
  drawHandlerRef,
  drawPositionsRef,
  drawLineEntityRef,
  routeCounterRef,
  selectedDroneNameRef,
  selectedAircraftNameRef,
  activeModel,
  activeStyle,
  isLineDrawingEnabled,
  droneListOptions,
  aircraftListOptions,
  setSavedRoutes,
}: Params) => {
  const clampRouteToTerrain = async (viewer: Cesium.Viewer, positions: Cesium.Cartesian3[]) => {
    const cartographics = positions.map((position) => {
      const cartographic = Cesium.Cartographic.fromCartesian(position);
      return new Cesium.Cartographic(cartographic.longitude, cartographic.latitude, 0);
    });

    if (viewer.terrainProvider instanceof Cesium.EllipsoidTerrainProvider) {
      return cartographics.map((cartographic) =>
        Cesium.Cartesian3.fromRadians(cartographic.longitude, cartographic.latitude, 0),
      );
    }

    try {
      const sampled = await Cesium.sampleTerrainMostDetailed(
        viewer.terrainProvider,
        cartographics.map((cartographic) => Cesium.Cartographic.clone(cartographic)),
      );
      return sampled.map((cartographic) =>
        Cesium.Cartesian3.fromRadians(cartographic.longitude, cartographic.latitude, cartographic.height ?? 0),
      );
    } catch {
      return cartographics.map((cartographic) =>
        Cesium.Cartesian3.fromRadians(cartographic.longitude, cartographic.latitude, 0),
      );
    }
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

  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer) {
      return;
    }

    safeDestroyHandler(drawHandlerRef.current);
    drawHandlerRef.current = null;

    if (!isLineDrawingEnabled) {
      const finalizeRoute = async () => {
        const rawPositions = [...drawPositionsRef.current];
        if (drawLineEntityRef.current) {
          if (rawPositions.length >= 2) {
            const travelMode = activeModel.text === "Ground Vehicle"
              ? "ground"
              : activeModel.text === "Person 3D Model"
                ? "person"
                : "air";
            const finalizedPositions = travelMode === "air"
              ? rawPositions
              : await clampRouteToTerrain(viewer, rawPositions);

            routeCounterRef.current += 1;
            const routeName = getRouteDisplayName(routeCounterRef.current);
            const coordinatesSummary = buildRouteCoordinatesSummary(finalizedPositions);

            drawLineEntityRef.current.name = routeName;
            drawLineEntityRef.current.polyline!.positions = new Cesium.ConstantProperty(finalizedPositions);
            setSavedRoutes((prev) => [...prev, { name: routeName, positions: finalizedPositions, coordinatesSummary, travelMode }]);
          } else {
            viewer.entities.remove(drawLineEntityRef.current);
          }
        }
        drawPositionsRef.current = [];
        drawLineEntityRef.current = null;
      };

      void finalizeRoute();
      return;
    }

    drawPositionsRef.current = [];
    drawLineEntityRef.current = null;

    drawHandlerRef.current = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);
    drawHandlerRef.current.setInputAction((click: Cesium.ScreenSpaceEventHandler.PositionedEvent) => {
      const isGroundLikeRoute = activeModel.text === "Ground Vehicle" || activeModel.text === "Person 3D Model";
      const ray = viewer.camera.getPickRay(click.position);
      const terrainPick = ray ? viewer.scene.globe.pick(ray, viewer.scene) : undefined;
      const pickedFromDepth = !isGroundLikeRoute && viewer.scene.pickPositionSupported ? viewer.scene.pickPosition(click.position) : undefined;
      const ellipsoidPick = viewer.camera.pickEllipsoid(click.position, viewer.scene.globe.ellipsoid);
      const cartesian = isGroundLikeRoute ? (terrainPick ?? ellipsoidPick) : (pickedFromDepth ?? terrainPick ?? ellipsoidPick);
      if (!cartesian) {
        return;
      }

      const cartographic = Cesium.Cartographic.fromCartesian(cartesian);
      let drawHeight = activeModel.height;
      if (activeModel.text === "Drone") {
        drawHeight = droneListOptions.find((drone) => drone.name === selectedDroneNameRef.current)?.height ?? 150;
      } else if (activeModel.text === "Aircraft") {
        if (activeStyle === "obstruction3d") {
          const terrainAtPoint = viewer.scene.globe.getHeight(new Cesium.Cartographic(cartographic.longitude, cartographic.latitude));
          drawHeight = (terrainAtPoint ?? 0) + OBSTRUCTION_AIRCRAFT_LINE_HEIGHT_ABOVE_TERRAIN_METERS;
        } else {
          drawHeight = aircraftListOptions.find((aircraft) => aircraft.name === selectedAircraftNameRef.current)?.height ?? activeModel.height;
        }
      } else if (activeModel.text === "Ground Vehicle") {
        drawHeight = cartographic.height ?? 0;
      } else if (activeModel.text === "Person 3D Model") {
        drawHeight = cartographic.height ?? 0;
      }

      const elevatedPosition = Cesium.Cartesian3.fromRadians(cartographic.longitude, cartographic.latitude, drawHeight);
      drawPositionsRef.current.push(elevatedPosition);
      if (!drawLineEntityRef.current) {
        drawLineEntityRef.current = viewer.entities.add({
          name: "User LineString",
          polyline: {
            positions: new Cesium.CallbackProperty(() => drawPositionsRef.current, false),
            width: 4,
            material: Cesium.Color.YELLOW,
            clampToGround: activeModel.text === "Ground Vehicle" || activeModel.text === "Person 3D Model",
          },
        });
      }
    }, Cesium.ScreenSpaceEventType.LEFT_CLICK);

    return () => {
      safeDestroyHandler(drawHandlerRef.current);
      drawHandlerRef.current = null;
    };
  }, [
    viewerRef,
    drawHandlerRef,
    drawPositionsRef,
    drawLineEntityRef,
    routeCounterRef,
    selectedDroneNameRef,
    selectedAircraftNameRef,
    activeModel.height,
    activeModel.text,
    activeStyle,
    aircraftListOptions,
    droneListOptions,
    isLineDrawingEnabled,
    setSavedRoutes,
  ]);
};
