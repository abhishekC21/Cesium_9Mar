import { MutableRefObject, useEffect } from "react";
import * as Cesium from "cesium";
import { ModelOption, RouteAssignment, SavedRoute } from "../types/appTypes";
import {
  AIRCRAFT_ROUTE_SPEED_METERS_PER_SECOND,
  DRONE_ROUTE_SPEED_METERS_PER_SECOND,
  GROUND_ROUTE_SPEED_METERS_PER_SECOND,
  PERSON_WALK_SPEED_METERS_PER_SECOND,
} from "../constants/appConfig";
import { focusEntity, setDriverCameraView, setDroneCameraView, setPilotCameraView } from "../utils/cameraHelpers";

type Params = {
  viewerRef: MutableRefObject<Cesium.Viewer | null>;
  activeModel: ModelOption;
  selectedDroneName: string;
  selectedAircraftName: string;
  selectedGroundVehicleName: string;
  selectedPersonName: string;
  selectedRouteName: string;
  savedRoutes: SavedRoute[];
  routeProgressRef: MutableRefObject<Record<string, number>>;
  aircraftAltitudeRef: MutableRefObject<Record<string, number>>;
  selectedDroneNameRef: MutableRefObject<string>;
  selectedAircraftNameRef: MutableRefObject<string>;
  selectedGroundVehicleNameRef: MutableRefObject<string>;
  selectedPersonNameRef: MutableRefObject<string>;
  activeModelTextRef: MutableRefObject<string>;
  hiddenGroundVehicleNameRef: MutableRefObject<string | null>;
  hiddenAircraftNameRef: MutableRefObject<string | null>;
  hiddenDroneNameRef: MutableRefObject<string | null>;
  isDriverViewEnabled: boolean;
  isPilotViewEnabled: boolean;
  isDroneViewEnabled: boolean;
  isPersonViewEnabled: boolean;
  isDriverViewEnabledRef: MutableRefObject<boolean>;
  isPilotViewEnabledRef: MutableRefObject<boolean>;
  isDroneViewEnabledRef: MutableRefObject<boolean>;
  isPersonViewEnabledRef: MutableRefObject<boolean>;
  setSelectedRouteName: (value: string) => void;
  setRouteAssignments: (value: (prev: Record<string, RouteAssignment>) => Record<string, RouteAssignment>) => void;
  setIsDriverViewEnabled: (value: (prev: boolean) => boolean) => void;
  setIsPilotViewEnabled: (value: (prev: boolean) => boolean) => void;
  setIsDroneViewEnabled: (value: (prev: boolean) => boolean) => void;
  setIsPersonViewEnabled: (value: (prev: boolean) => boolean) => void;
};

export const useVehicleSelectionControls = ({
  viewerRef,
  activeModel,
  selectedDroneName,
  selectedAircraftName,
  selectedGroundVehicleName,
  selectedPersonName,
  selectedRouteName,
  savedRoutes,
  routeProgressRef,
  aircraftAltitudeRef,
  selectedDroneNameRef,
  selectedAircraftNameRef,
  selectedGroundVehicleNameRef,
  selectedPersonNameRef,
  activeModelTextRef,
  hiddenGroundVehicleNameRef,
  hiddenAircraftNameRef,
  hiddenDroneNameRef,
  isDriverViewEnabled,
  isPilotViewEnabled,
  isDroneViewEnabled,
  isPersonViewEnabled,
  isDriverViewEnabledRef,
  isPilotViewEnabledRef,
  isDroneViewEnabledRef,
  isPersonViewEnabledRef,
  setSelectedRouteName,
  setRouteAssignments,
  setIsDriverViewEnabled,
  setIsPilotViewEnabled,
  setIsDroneViewEnabled,
  setIsPersonViewEnabled,
}: Params) => {
  useEffect(() => {
    activeModelTextRef.current = activeModel.text;
  }, [activeModel.text, activeModelTextRef]);

  useEffect(() => {
    selectedDroneNameRef.current = selectedDroneName;
  }, [selectedDroneName, selectedDroneNameRef]);

  useEffect(() => {
    selectedAircraftNameRef.current = selectedAircraftName;
  }, [selectedAircraftName, selectedAircraftNameRef]);

  useEffect(() => {
    selectedGroundVehicleNameRef.current = selectedGroundVehicleName;
  }, [selectedGroundVehicleName, selectedGroundVehicleNameRef]);

  useEffect(() => {
    selectedPersonNameRef.current = selectedPersonName;
  }, [selectedPersonName, selectedPersonNameRef]);

  useEffect(() => {
    isDriverViewEnabledRef.current = isDriverViewEnabled;
  }, [isDriverViewEnabled, isDriverViewEnabledRef]);

  useEffect(() => {
    isPilotViewEnabledRef.current = isPilotViewEnabled;
  }, [isPilotViewEnabled, isPilotViewEnabledRef]);

  useEffect(() => {
    isDroneViewEnabledRef.current = isDroneViewEnabled;
  }, [isDroneViewEnabled, isDroneViewEnabledRef]);

  useEffect(() => {
    isPersonViewEnabledRef.current = isPersonViewEnabled;
  }, [isPersonViewEnabled, isPersonViewEnabledRef]);

  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer) {
      return;
    }

    const groundVehicles = viewer.entities.values.filter((entity) => entity.name?.startsWith("G"));
    groundVehicles.forEach((entity) => {
      entity.show = true;
    });
    hiddenGroundVehicleNameRef.current = null;

    if (activeModel.text === "Ground Vehicle" && isDriverViewEnabled) {
      const targetEntity = groundVehicles.find((entity) => entity.name === selectedGroundVehicleName);
      if (targetEntity) {
        targetEntity.show = false;
        hiddenGroundVehicleNameRef.current = targetEntity.name ?? null;
      }
    }

    const aircraftEntities = viewer.entities.values.filter((entity) => entity.name?.startsWith("A"));
    aircraftEntities.forEach((entity) => {
      entity.show = true;
    });
    hiddenAircraftNameRef.current = null;

    if (activeModel.text === "Aircraft" && isPilotViewEnabled) {
      const targetEntity = aircraftEntities.find((entity) => entity.name === selectedAircraftName);
      if (targetEntity) {
        targetEntity.show = false;
        hiddenAircraftNameRef.current = targetEntity.name ?? null;
      }
    }

    const droneEntities = viewer.entities.values.filter((entity) => entity.name?.startsWith("D"));
    droneEntities.forEach((entity) => {
      entity.show = true;
    });
    hiddenDroneNameRef.current = null;

    if (activeModel.text === "Drone" && isDroneViewEnabled) {
      const targetEntity = droneEntities.find((entity) => entity.name === selectedDroneName);
      if (targetEntity) {
        targetEntity.show = false;
        hiddenDroneNameRef.current = targetEntity.name ?? null;
      }
    }
  }, [
    activeModel.text,
    isDriverViewEnabled,
    isPilotViewEnabled,
    isDroneViewEnabled,
    isPersonViewEnabled,
    savedRoutes,
    selectedAircraftName,
    selectedDroneName,
    selectedGroundVehicleName,
    selectedPersonName,
    viewerRef,
    hiddenGroundVehicleNameRef,
    hiddenAircraftNameRef,
    hiddenDroneNameRef,
  ]);

  useEffect(() => {
    if (savedRoutes.length === 0) {
      setSelectedRouteName("");
      return;
    }
    if (!savedRoutes.some((route) => route.name === selectedRouteName)) {
      setSelectedRouteName(savedRoutes[savedRoutes.length - 1].name);
    }
  }, [savedRoutes, selectedRouteName, setSelectedRouteName]);

  const handleAssignRoute = (customSpeedKmh?: number) => {
    const selectedVehicleName = activeModel.text === "Aircraft"
      ? selectedAircraftName
      : activeModel.text === "Ground Vehicle"
        ? selectedGroundVehicleName
        : activeModel.text === "Person 3D Model"
          ? selectedPersonName
          : selectedDroneName;
    if (!selectedVehicleName || !selectedRouteName) {
      return;
    }
    const route = savedRoutes.find((savedRoute) => savedRoute.name === selectedRouteName);
    routeProgressRef.current[selectedVehicleName] = 0;
    if (selectedVehicleName.startsWith("A")) {
      delete aircraftAltitudeRef.current[selectedVehicleName];
    }
    const speedMps = selectedVehicleName.startsWith("A")
      ? AIRCRAFT_ROUTE_SPEED_METERS_PER_SECOND
      : selectedVehicleName.startsWith("G")
        ? Math.max((customSpeedKmh ?? (GROUND_ROUTE_SPEED_METERS_PER_SECOND * 3.6)) / 3.6, 0.5)
        : selectedVehicleName.startsWith("P")
          ? Math.max((customSpeedKmh ?? (PERSON_WALK_SPEED_METERS_PER_SECOND * 3.6)) / 3.6, 0.2)
          : DRONE_ROUTE_SPEED_METERS_PER_SECOND;
    setRouteAssignments((prev) => ({ ...prev, [selectedVehicleName]: { routeName: selectedRouteName, speedMps } }));

    const viewer = viewerRef.current;
    const movingEntity = viewer?.entities.values.find((entity) => entity.name === selectedVehicleName);
    if (viewer && movingEntity && route && route.positions.length > 0) {
      movingEntity.position = new Cesium.ConstantPositionProperty(route.positions[0]);
    }
  };

  const handleDriverViewToggle = () => {
    const viewer = viewerRef.current;
    const targetEntity = viewer?.entities.values.find((entity) => entity.name === selectedGroundVehicleNameRef.current);

    setIsDriverViewEnabled((prev) => {
      const next = !prev;
      if (viewer && targetEntity) {
        if (next) {
          setDriverCameraView(viewer, targetEntity, Cesium.JulianDate.now());
        } else {
          focusEntity(viewer, selectedGroundVehicleNameRef.current, new Cesium.HeadingPitchRange(Cesium.Math.toRadians(0), Cesium.Math.toRadians(-20), 220));
        }
      }
      return next;
    });
  };

  const handlePilotViewToggle = () => {
    const viewer = viewerRef.current;
    const targetEntity = viewer?.entities.values.find((entity) => entity.name === selectedAircraftNameRef.current);

    setIsPilotViewEnabled((prev) => {
      const next = !prev;
      if (viewer && targetEntity) {
        if (next) {
          setPilotCameraView(viewer, targetEntity, Cesium.JulianDate.now());
        } else {
          focusEntity(viewer, selectedAircraftNameRef.current, new Cesium.HeadingPitchRange(Cesium.Math.toRadians(0), Cesium.Math.toRadians(-20), 500));
        }
      }
      return next;
    });
  };

  const handleDroneViewToggle = () => {
    const viewer = viewerRef.current;
    const targetEntity = viewer?.entities.values.find((entity) => entity.name === selectedDroneNameRef.current);

    setIsDroneViewEnabled((prev) => {
      const next = !prev;
      if (viewer && targetEntity) {
        if (next) {
          setDroneCameraView(viewer, targetEntity, Cesium.JulianDate.now());
        } else {
          focusEntity(viewer, selectedDroneNameRef.current);
        }
      }
      return next;
    });
  };

  const handlePersonViewToggle = () => {
    setIsPersonViewEnabled((prev) => !prev);
  };

  return { handleAssignRoute, handleDriverViewToggle, handlePilotViewToggle, handleDroneViewToggle, handlePersonViewToggle };
};
