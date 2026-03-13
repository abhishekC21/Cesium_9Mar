import { MutableRefObject, useEffect } from "react";
import * as Cesium from "cesium";
import {
  INDIA_MODEL_ORIGIN,
  OBSTRUCTION_AIRCRAFT_SPAWN_ABOVE_TERRAIN_METERS,
  OBSTRUCTION_PERSON_HEADING_DEG,
} from "../constants/appConfig";
import { LINKS } from "../constants/constant";
import { ModelOption, SavedRoute, VehicleOption } from "../types/appTypes";
import { focusEntity, setDriverCameraView, setDroneCameraView, setPilotCameraView } from "../utils/cameraHelpers";
import { addPersonEntities } from "../managers/PersonModelManager";

type Params = {
  viewerRef: MutableRefObject<Cesium.Viewer | null>;
  activeModel: ModelOption;
  activeStyle: string;
  styleAppliedVersion?: number;
  aircraftListOptions: VehicleOption[];
  groundVehicleListOptions: VehicleOption[];
  droneOffsets: Array<{ lonOffset: number; latOffset: number; heightOffset: number }>;
  savedRoutes: SavedRoute[];
  selectedDroneNameRef: MutableRefObject<string>;
  selectedAircraftNameRef: MutableRefObject<string>;
  selectedGroundVehicleNameRef: MutableRefObject<string>;
  selectedPersonNameRef: MutableRefObject<string>;
  isDriverViewEnabledRef: MutableRefObject<boolean>;
  isPilotViewEnabledRef: MutableRefObject<boolean>;
  isDroneViewEnabledRef: MutableRefObject<boolean>;
  setLoading: (value: boolean) => void;
};

export const useEntityPopulationEffect = ({
  viewerRef,
  activeModel,
  activeStyle,
  styleAppliedVersion,
  aircraftListOptions,
  groundVehicleListOptions,
  droneOffsets,
  savedRoutes,
  selectedDroneNameRef,
  selectedAircraftNameRef,
  selectedGroundVehicleNameRef,
  selectedPersonNameRef,
  isDriverViewEnabledRef,
  isPilotViewEnabledRef,
  isDroneViewEnabledRef,
  setLoading,
}: Params) => {
  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer) {
      return;
    }
    let cancelled = false;
    const isTerrainGroundStyle =
      activeStyle === "mountainRoads" || activeStyle === "obstruction3d" || activeStyle === "satellite";

    if (activeModel.checkBasis && !Cesium.FeatureDetection.supportsBasis(viewer.scene)) {
      window.alert("This browser does not support Basis Universal compressed textures");
    }

    setLoading(true);
    viewer.entities.removeAll();
    const isPersonModel = activeModel.text === "Person 3D Model";

    const position = Cesium.Cartesian3.fromDegrees(INDIA_MODEL_ORIGIN.lon, INDIA_MODEL_ORIGIN.lat, activeModel.height);
    const hpr = new Cesium.HeadingPitchRoll(Cesium.Math.toRadians(45), 0, 0);
    const orientation = Cesium.Transforms.headingPitchRollQuaternion(position, hpr);

    const selectedEntity = activeModel.text === "Aircraft" || activeModel.text === "Ground Vehicle" || isPersonModel
      ? null
      : viewer.entities.add({
          name: activeModel.text,
          position,
          orientation,
          model: { uri: activeModel.url, minimumPixelSize: 128, maximumScale: 20000 },
        });

<<<<<<< HEAD
    const sampleGroundVehicleHeights = async () => {
      const cartographics = groundVehicleListOptions.map((vehicleOption) =>
        Cesium.Cartographic.fromDegrees(vehicleOption.lon, vehicleOption.lat),
      );

      if (viewer.terrainProvider instanceof Cesium.EllipsoidTerrainProvider) {
        return cartographics.map((cartographic) => Cesium.Cartographic.clone(cartographic));
      }

      try {
        return await Cesium.sampleTerrainMostDetailed(
          viewer.terrainProvider,
          cartographics.map((cartographic) => Cesium.Cartographic.clone(cartographic)),
        );
      } catch {
        return cartographics.map((cartographic) => Cesium.Cartographic.clone(cartographic));
      }
    };

=======
>>>>>>> 13dea999a689e16ed460519c1d2b427bb2bee168
    const populateEntities = async () => {
      if (activeModel.text === "Aircraft") {
        aircraftListOptions.forEach((aircraftOption, index) => {
        const sampledTerrainHeight = activeStyle === "obstruction3d"
          ? viewer.scene.globe.getHeight(new Cesium.Cartographic(Cesium.Math.toRadians(aircraftOption.lon), Cesium.Math.toRadians(aircraftOption.lat))) ?? 0
          : 0;
        const spawnHeight = activeStyle === "obstruction3d"
          ? sampledTerrainHeight + OBSTRUCTION_AIRCRAFT_SPAWN_ABOVE_TERRAIN_METERS
          : aircraftOption.height;
        const aircraftPosition = Cesium.Cartesian3.fromDegrees(aircraftOption.lon, aircraftOption.lat, spawnHeight);

        viewer.entities.add({
          name: `A${index + 1}`,
          position: aircraftPosition,
          orientation: Cesium.Transforms.headingPitchRollQuaternion(aircraftPosition, hpr),
          model: { uri: activeModel.url, minimumPixelSize: 128, maximumScale: 20000 },
          label: {
            text: `A${index + 1}`,
            fillColor: Cesium.Color.WHITE,
            outlineColor: Cesium.Color.BLACK,
            outlineWidth: 3,
            style: Cesium.LabelStyle.FILL_AND_OUTLINE,
            pixelOffset: new Cesium.Cartesian2(0, -36),
            verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
            scale: 0.7,
          },
        });
        });
      }

      if (activeModel.text === "Ground Vehicle") {
        const sampledVehicleCartographics = isTerrainGroundStyle
<<<<<<< HEAD
          ? await sampleGroundVehicleHeights()
          : groundVehicleListOptions.map((vehicleOption) =>
              Cesium.Cartographic.fromDegrees(vehicleOption.lon, vehicleOption.lat, 0),
            );
=======
          ? await Cesium.sampleTerrainMostDetailed(
              viewer.terrainProvider,
              groundVehicleListOptions.map((vehicleOption) =>
                Cesium.Cartographic.fromDegrees(vehicleOption.lon, vehicleOption.lat),
              ),
            )
          : groundVehicleListOptions.map((vehicleOption) => Cesium.Cartographic.fromDegrees(vehicleOption.lon, vehicleOption.lat, 0));
>>>>>>> 13dea999a689e16ed460519c1d2b427bb2bee168

        if (cancelled) {
          return;
        }

        groundVehicleListOptions.forEach((vehicleOption, index) => {
          const sampledHeight = sampledVehicleCartographics[index]?.height ?? 0;
          const vehiclePosition = Cesium.Cartesian3.fromDegrees(vehicleOption.lon, vehicleOption.lat, sampledHeight + 0.55);
          viewer.entities.add({
          name: `G${index + 1}`,
          position: vehiclePosition,
          orientation: Cesium.Transforms.headingPitchRollQuaternion(vehiclePosition, hpr),
          model: {
            uri: activeModel.url,
            scale: 1.9,
            minimumPixelSize: 96,
            maximumScale: 220,
            color: Cesium.Color.WHITE,
            shadows: Cesium.ShadowMode.DISABLED,
          },
          label: {
            text: `G${index + 1}`,
            fillColor: Cesium.Color.WHITE,
            outlineColor: Cesium.Color.BLACK,
            outlineWidth: 3,
            style: Cesium.LabelStyle.FILL_AND_OUTLINE,
            pixelOffset: new Cesium.Cartesian2(0, -36),
            verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
            scale: 0.65,
          },
          });
        });
      }

      if (isPersonModel) {
        addPersonEntities(viewer, activeModel.url, activeStyle === "obstruction3d" ? OBSTRUCTION_PERSON_HEADING_DEG : 0);
      } else {
        droneOffsets.forEach((offset, index) => {
        const dronePosition = Cesium.Cartesian3.fromDegrees(INDIA_MODEL_ORIGIN.lon + offset.lonOffset, INDIA_MODEL_ORIGIN.lat + offset.latOffset, 150 + offset.heightOffset);
        viewer.entities.add({
          name: `D${index + 1}`,
          position: dronePosition,
          orientation: Cesium.Transforms.headingPitchRollQuaternion(dronePosition, hpr),
          model: { uri: `${LINKS.sampleModelBase}/CesiumDrone/CesiumDrone.glb`, minimumPixelSize: 64, maximumScale: 400 },
          label: {
            text: `D${index + 1}`,
            fillColor: Cesium.Color.WHITE,
            outlineColor: Cesium.Color.BLACK,
            outlineWidth: 3,
            style: Cesium.LabelStyle.FILL_AND_OUTLINE,
            pixelOffset: new Cesium.Cartesian2(0, -34),
            verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
            scale: 0.65,
          },
        });
        });
      }

      savedRoutes.forEach((route) => {
        viewer.entities.add({
        name: route.name,
        polyline: {
          positions: route.positions,
          width: 4,
          material: route.travelMode === "ground" ? Cesium.Color.fromCssColorString("#ffd166") : Cesium.Color.YELLOW,
          clampToGround: route.travelMode === "ground" || route.travelMode === "person",
        },
        });
      });

      if (activeModel.text === "Drone") {
        const target = viewer.entities.values.find((entity) => entity.name === selectedDroneNameRef.current);
        if (target && isDroneViewEnabledRef.current) setDroneCameraView(viewer, target, Cesium.JulianDate.now());
        else focusEntity(viewer, selectedDroneNameRef.current);
      } else if (activeModel.text === "Aircraft") {
        const target = viewer.entities.values.find((entity) => entity.name === selectedAircraftNameRef.current);
        if (target && isPilotViewEnabledRef.current) setPilotCameraView(viewer, target, Cesium.JulianDate.now());
        else focusEntity(viewer, selectedAircraftNameRef.current, new Cesium.HeadingPitchRange(Cesium.Math.toRadians(0), Cesium.Math.toRadians(-20), 500));
      } else if (activeModel.text === "Ground Vehicle") {
        const target = viewer.entities.values.find((entity) => entity.name === selectedGroundVehicleNameRef.current);
        if (target && isDriverViewEnabledRef.current) setDriverCameraView(viewer, target, Cesium.JulianDate.now());
        else focusEntity(viewer, selectedGroundVehicleNameRef.current, new Cesium.HeadingPitchRange(Cesium.Math.toRadians(0), Cesium.Math.toRadians(-20), 220));
      } else if (isPersonModel) {
        focusEntity(viewer, selectedPersonNameRef.current, new Cesium.HeadingPitchRange(0, Cesium.Math.toRadians(-20), 80));
      } else {
        viewer.camera.lookAtTransform(Cesium.Matrix4.IDENTITY);
        if (selectedEntity) {
          viewer.trackedEntity = selectedEntity;
        }
      }
    };

    void populateEntities();

    const timer = window.setTimeout(() => {
      if (cancelled) {
        return;
      }
      if (viewerRef.current !== viewer) {
        return;
      }
      try {
        if (!viewer.isDestroyed()) {
          setLoading(false);
        }
      } catch {
        // Ignore timing race during viewer teardown.
      }
    }, 800);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [activeModel, activeStyle, styleAppliedVersion, aircraftListOptions, droneOffsets, groundVehicleListOptions, savedRoutes, selectedPersonNameRef, viewerRef, setLoading]);
};
