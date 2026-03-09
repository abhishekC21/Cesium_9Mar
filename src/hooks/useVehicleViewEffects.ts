import { MutableRefObject, useEffect } from "react";
import * as Cesium from "cesium";
import { ModelOption, VehicleOption } from "../types/appTypes";
import { focusEntity, setDriverCameraView, setDroneCameraView, setPilotCameraView } from "../utils/cameraHelpers";

type Params = {
  viewerRef: MutableRefObject<Cesium.Viewer | null>;
  activeModel: ModelOption;
  selectedDroneName: string;
  selectedAircraftName: string;
  selectedGroundVehicleName: string;
  selectedPersonName: string;
  droneListOptions: VehicleOption[];
  aircraftListOptions: VehicleOption[];
  groundVehicleListOptions: VehicleOption[];
  personListOptions: VehicleOption[];
  isDriverViewEnabled: boolean;
  isPilotViewEnabled: boolean;
  isDroneViewEnabled: boolean;
  isPersonViewEnabled: boolean;
  setIsDriverViewEnabled: (value: boolean) => void;
  setIsPilotViewEnabled: (value: boolean) => void;
  setIsDroneViewEnabled: (value: boolean) => void;
};

export const useVehicleViewEffects = ({
  viewerRef,
  activeModel,
  selectedDroneName,
  selectedAircraftName,
  selectedGroundVehicleName,
  selectedPersonName,
  droneListOptions,
  aircraftListOptions,
  groundVehicleListOptions,
  personListOptions,
  isDriverViewEnabled,
  isPilotViewEnabled,
  isDroneViewEnabled,
  isPersonViewEnabled,
  setIsDriverViewEnabled,
  setIsPilotViewEnabled,
  setIsDroneViewEnabled,
}: Params) => {
  useEffect(() => {
    if (activeModel.text !== "Ground Vehicle" && isDriverViewEnabled) {
      setIsDriverViewEnabled(false);
    }
  }, [activeModel.text, isDriverViewEnabled, setIsDriverViewEnabled]);

  useEffect(() => {
    if (activeModel.text !== "Aircraft" && isPilotViewEnabled) {
      setIsPilotViewEnabled(false);
    }
  }, [activeModel.text, isPilotViewEnabled, setIsPilotViewEnabled]);

  useEffect(() => {
    if (activeModel.text !== "Drone" && isDroneViewEnabled) {
      setIsDroneViewEnabled(false);
    }
  }, [activeModel.text, isDroneViewEnabled, setIsDroneViewEnabled]);

  useEffect(() => {
    if (!isDriverViewEnabled || activeModel.text !== "Ground Vehicle") {
      return;
    }
    const viewer = viewerRef.current;
    if (!viewer) {
      return;
    }
    const targetEntity = viewer.entities.values.find((entity) => entity.name === selectedGroundVehicleName);
    if (targetEntity) {
      setDriverCameraView(viewer, targetEntity, Cesium.JulianDate.now());
    }
  }, [activeModel.text, isDriverViewEnabled, selectedGroundVehicleName, viewerRef]);

  useEffect(() => {
    if (!isPilotViewEnabled || activeModel.text !== "Aircraft") {
      return;
    }
    const viewer = viewerRef.current;
    if (!viewer) {
      return;
    }
    const targetEntity = viewer.entities.values.find((entity) => entity.name === selectedAircraftName);
    if (targetEntity) {
      setPilotCameraView(viewer, targetEntity, Cesium.JulianDate.now());
    }
  }, [activeModel.text, isPilotViewEnabled, selectedAircraftName, viewerRef]);

  useEffect(() => {
    if (!isDroneViewEnabled || activeModel.text !== "Drone") {
      return;
    }
    const viewer = viewerRef.current;
    if (!viewer) {
      return;
    }
    const targetEntity = viewer.entities.values.find((entity) => entity.name === selectedDroneName);
    if (targetEntity) {
      setDroneCameraView(viewer, targetEntity, Cesium.JulianDate.now());
    }
  }, [activeModel.text, isDroneViewEnabled, selectedDroneName, viewerRef]);

  useEffect(() => {
    if (activeModel.text !== "Drone") {
      return;
    }
    const selectedDrone = droneListOptions.find((option) => option.name === selectedDroneName);
    const viewer = viewerRef.current;
    if (!selectedDrone || !viewer || isDroneViewEnabled) {
      return;
    }
    const targetEntity = viewer.entities.values.find((entity) => entity.name === selectedDrone.name);
    if (targetEntity) {
      focusEntity(viewer, selectedDrone.name);
    }
  }, [activeModel.text, droneListOptions, isDroneViewEnabled, selectedDroneName, viewerRef]);

  useEffect(() => {
    if (activeModel.text !== "Aircraft") {
      return;
    }
    const selectedAircraft = aircraftListOptions.find((option) => option.name === selectedAircraftName);
    const viewer = viewerRef.current;
    if (!selectedAircraft || !viewer || isPilotViewEnabled) {
      return;
    }
    const targetEntity = viewer.entities.values.find((entity) => entity.name === selectedAircraft.name);
    if (targetEntity) {
      focusEntity(viewer, selectedAircraft.name, new Cesium.HeadingPitchRange(Cesium.Math.toRadians(0), Cesium.Math.toRadians(-20), 500));
    }
  }, [activeModel.text, aircraftListOptions, isPilotViewEnabled, selectedAircraftName, viewerRef]);

  useEffect(() => {
    if (activeModel.text !== "Ground Vehicle") {
      return;
    }
    const selectedVehicle = groundVehicleListOptions.find((option) => option.name === selectedGroundVehicleName);
    const viewer = viewerRef.current;
    if (!selectedVehicle || !viewer || isDriverViewEnabled) {
      return;
    }
    const targetEntity = viewer.entities.values.find((entity) => entity.name === selectedVehicle.name);
    if (targetEntity) {
      focusEntity(viewer, selectedVehicle.name, new Cesium.HeadingPitchRange(Cesium.Math.toRadians(0), Cesium.Math.toRadians(-20), 220));
    }
  }, [activeModel.text, groundVehicleListOptions, isDriverViewEnabled, selectedGroundVehicleName, viewerRef]);

  useEffect(() => {
    if (activeModel.text !== "Person 3D Model") {
      return;
    }
    const selectedPerson = personListOptions.find((option) => option.name === selectedPersonName);
    const viewer = viewerRef.current;
    if (!selectedPerson || !viewer || isPersonViewEnabled) {
      return;
    }
    const targetEntity = viewer.entities.values.find((entity) => entity.name === selectedPerson.name);
    if (targetEntity) {
      focusEntity(viewer, selectedPerson.name, new Cesium.HeadingPitchRange(0, Cesium.Math.toRadians(-20), 80));
    }
  }, [activeModel.text, isPersonViewEnabled, personListOptions, selectedPersonName, viewerRef]);
};
