import { useEffect, useRef, useState } from "react";
import * as Cesium from "cesium";
import CursorCoordinates from "./components/CursorCoordinates";
import InspectionPanel from "./components/InspectionPanel";
import LoadingOverlay from "./components/LoadingOverlay";
import MapStylePanel from "./components/MapStylePanel";
import ToolbarPanel from "./components/ToolbarPanel";
import VehicleViewPanels from "./components/VehicleViewPanels";
import { GROUND_ROUTE_SPEED_METERS_PER_SECOND, PERSON_WALK_SPEED_METERS_PER_SECOND, mapStyleOptions, modelOptions } from "./constants/appConfig";
import { useAppBindings } from "./hooks/useAppBindings";
import { useRouteAnimationEffect } from "./hooks/useRouteAnimationEffect";
import { useVehicleSelectionControls } from "./hooks/useVehicleSelectionControls";
import { useMapStyleEffect } from "./hooks/useMapStyleEffect";
import { useLineDrawingEffect } from "./hooks/useLineDrawingEffect";
import { useEntityPopulationEffect } from "./hooks/useEntityPopulationEffect";
import { useVehicleViewEffects } from "./hooks/useVehicleViewEffects";
import { useViewerBaseEffects } from "./hooks/useViewerBaseEffects";
import { useVehicleOptions } from "./hooks/useVehicleOptions";
import { useInspectionControls } from "./hooks/useInspectionControls";
import { usePersonCameraController } from "./hooks/usePersonCameraController";
import { VehicleRouteRuntime } from "./types/appTypes";

function App() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const viewerRef = useRef<Cesium.Viewer | null>(null);
  const worldTerrainRef = useRef<Cesium.TerrainProvider | null>(null);
  const photorealisticTilesetRef = useRef<Cesium.Cesium3DTileset | null>(null);
  const meshTilesetRef = useRef<Cesium.Cesium3DTileset | null>(null);
  const obstructionBuildingsRef = useRef<Cesium.Cesium3DTileset | null>(null);
  const vegetationTilesetRef = useRef<Cesium.Cesium3DTileset | null>(null);
  const drawHandlerRef = useRef<Cesium.ScreenSpaceEventHandler | null>(null);
  const cursorHandlerRef = useRef<Cesium.ScreenSpaceEventHandler | null>(null);
  const inspectHandlerRef = useRef<Cesium.ScreenSpaceEventHandler | null>(null);
  const selectedFeatureRef = useRef<Cesium.Cesium3DTileFeature | null>(null);
  const selectedFeatureColorRef = useRef<Cesium.Color | null>(null);
  const terrainHighlightRef = useRef<Cesium.Entity | null>(null);
  const routeCounterRef = useRef(0);
  const routeProgressRef = useRef<Record<string, number>>({});
  const aircraftAltitudeRef = useRef<Record<string, number>>({});
  const lastTickTimeRef = useRef<Cesium.JulianDate | null>(null);
  const drawPositionsRef = useRef<Cesium.Cartesian3[]>([]);
  const drawLineEntityRef = useRef<Cesium.Entity | null>(null);
  const [isPersonViewEnabled, setIsPersonViewEnabled] = useState(false);
  const [groundVehicleSpeedKmh, setGroundVehicleSpeedKmh] = useState(String(Math.round(GROUND_ROUTE_SPEED_METERS_PER_SECOND * 3.6)));
  const [personSpeedKmh, setPersonSpeedKmh] = useState(String((PERSON_WALK_SPEED_METERS_PER_SECOND * 3.6).toFixed(1)));
  const [vehicleRouteRuntime, setVehicleRouteRuntime] = useState<Record<string, VehicleRouteRuntime>>({});
  const [styleAppliedVersion, setStyleAppliedVersion] = useState(0);

  const {
    loading,
    activeStyle,
    activeModel,
    isLineDrawingEnabled,
    tileMeshError,
    selectedDroneName,
    selectedAircraftName,
    selectedGroundVehicleName,
    selectedPersonName,
    savedRoutes,
    selectedRouteName,
    routeAssignments,
    isDriverViewEnabled,
    isPilotViewEnabled,
    isDroneViewEnabled,
    inspectionInfo,
    cursorCoordinates,
    setLoading,
    setActiveModel,
    setActiveStyle,
    setIsLineDrawingEnabled,
    setTileMeshError,
    setSelectedDroneName,
    setSelectedAircraftName,
    setSelectedGroundVehicleName,
    setSelectedPersonName,
    setSavedRoutes,
    setSelectedRouteName,
    setRouteAssignments,
    setIsDriverViewEnabled,
    setIsPilotViewEnabled,
    setIsDroneViewEnabled,
    setInspectionInfo,
    setCursorCoordinates,
  } = useAppBindings();

  const activeModelTextRef = useRef(activeModel.text);
  const selectedDroneNameRef = useRef(selectedDroneName);
  const selectedAircraftNameRef = useRef(selectedAircraftName);
  const selectedGroundVehicleNameRef = useRef(selectedGroundVehicleName);
  const selectedPersonNameRef = useRef(selectedPersonName);
  const isDriverViewEnabledRef = useRef(isDriverViewEnabled);
  const isPilotViewEnabledRef = useRef(isPilotViewEnabled);
  const isDroneViewEnabledRef = useRef(isDroneViewEnabled);
  const isPersonViewEnabledRef = useRef(isPersonViewEnabled);
  const hiddenGroundVehicleNameRef = useRef<string | null>(null);
  const hiddenAircraftNameRef = useRef<string | null>(null);
  const hiddenDroneNameRef = useRef<string | null>(null);

  const { droneOffsets, maxFormationOffset, droneListOptions, aircraftListOptions, groundVehicleListOptions, personListOptions } =
    useVehicleOptions(activeStyle);

  const { clearInspectionHighlightInViewer, inspectionDirectionButtons, onFocusInspectionDirection } = useInspectionControls(
    viewerRef,
    selectedFeatureRef,
    selectedFeatureColorRef,
    terrainHighlightRef,
    inspectionInfo,
  );

  const { handleAssignRoute, handleDriverViewToggle, handlePilotViewToggle, handleDroneViewToggle, handlePersonViewToggle } =
    useVehicleSelectionControls({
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
    });

  useRouteAnimationEffect({
    viewerRef,
    routeAssignments,
    savedRoutes,
    activeStyle,
    routeProgressRef,
    aircraftAltitudeRef,
    lastTickTimeRef,
    isDriverViewEnabledRef,
    isPilotViewEnabledRef,
    isDroneViewEnabledRef,
    selectedGroundVehicleNameRef,
    selectedAircraftNameRef,
    selectedDroneNameRef,
    setVehicleRouteRuntime,
  });

  useViewerBaseEffects({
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
    clearInspectionHighlightInViewer,
  });

  useMapStyleEffect({
    viewerRef,
    worldTerrainRef,
    photorealisticTilesetRef,
    meshTilesetRef,
    obstructionBuildingsRef,
    vegetationTilesetRef,
    activeStyle,
    activeModelTextRef,
    selectedDroneNameRef,
    selectedAircraftNameRef,
    selectedGroundVehicleNameRef,
    selectedPersonNameRef,
    isDriverViewEnabledRef,
    isPilotViewEnabledRef,
    isDroneViewEnabledRef,
    setLoading,
    setTileMeshError,
    onStyleApplied: () => setStyleAppliedVersion((value) => value + 1),
  });

  useVehicleViewEffects({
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
    setIsDriverViewEnabled: (value) => setIsDriverViewEnabled(value),
    setIsPilotViewEnabled: (value) => setIsPilotViewEnabled(value),
    setIsDroneViewEnabled: (value) => setIsDroneViewEnabled(value),
  });

  useLineDrawingEffect({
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
  });

  usePersonCameraController({
    viewerRef,
    selectedPersonName,
    isPersonViewEnabled,
  });

  useEntityPopulationEffect({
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
  });

  useEffect(() => {
    selectedPersonNameRef.current = selectedPersonName;
  }, [selectedPersonName]);

  useEffect(() => {
    isPersonViewEnabledRef.current = isPersonViewEnabled;
  }, [isPersonViewEnabled]);

  useEffect(() => {
    if (activeModel.text !== "Ground Vehicle") {
      return;
    }

    const assignment = routeAssignments[selectedGroundVehicleName];
    if (assignment) {
      setGroundVehicleSpeedKmh(String(Math.round(assignment.speedMps * 3.6)));
    } else {
      setGroundVehicleSpeedKmh(String(Math.round(GROUND_ROUTE_SPEED_METERS_PER_SECOND * 3.6)));
    }
  }, [activeModel.text, routeAssignments, selectedGroundVehicleName]);

  useEffect(() => {
    if (activeModel.text !== "Person 3D Model") {
      return;
    }

    const assignment = routeAssignments[selectedPersonName];
    if (assignment) {
      setPersonSpeedKmh((assignment.speedMps * 3.6).toFixed(1));
    } else {
      setPersonSpeedKmh((PERSON_WALK_SPEED_METERS_PER_SECOND * 3.6).toFixed(1));
    }
  }, [activeModel.text, routeAssignments, selectedPersonName]);

  useEffect(() => {
    if (activeModel.text !== "Person 3D Model") {
      setIsPersonViewEnabled(false);
    }
  }, [activeModel.text]);

  return (
    <div className="appRoot">
      <div id="cesiumContainer" ref={containerRef} className="fullSize" />
      {loading && <LoadingOverlay />}
      <ToolbarPanel
        activeModel={activeModel}
        maxFormationOffset={maxFormationOffset}
        modelOptions={modelOptions}
        selectedDroneName={selectedDroneName}
        selectedAircraftName={selectedAircraftName}
        selectedGroundVehicleName={selectedGroundVehicleName}
        selectedPersonName={selectedPersonName}
        droneListOptions={droneListOptions}
        aircraftListOptions={aircraftListOptions}
        groundVehicleListOptions={groundVehicleListOptions}
        personListOptions={personListOptions}
        savedRoutes={savedRoutes}
        selectedRouteName={selectedRouteName}
        routeAssignments={routeAssignments}
        groundVehicleSpeedKmh={groundVehicleSpeedKmh}
        personSpeedKmh={personSpeedKmh}
        onModelChange={(modelText) => {
          const selected = modelOptions.find((option) => option.text === modelText);
          if (selected) {
            setActiveModel(selected);
          }
        }}
        onVehicleChange={(name) => {
          if (activeModel.text === "Drone") {
            setSelectedDroneName(name);
          } else if (activeModel.text === "Aircraft") {
            setSelectedAircraftName(name);
          } else if (activeModel.text === "Ground Vehicle") {
            setSelectedGroundVehicleName(name);
          } else {
            setSelectedPersonName(name);
          }
        }}
        onRouteSelectChange={setSelectedRouteName}
        onGroundVehicleSpeedChange={setGroundVehicleSpeedKmh}
        onPersonSpeedChange={setPersonSpeedKmh}
        onAssignRoute={() => handleAssignRoute(Number(activeModel.text === "Person 3D Model" ? personSpeedKmh : groundVehicleSpeedKmh))}
      />
      <VehicleViewPanels
        activeModelText={activeModel.text}
        routeAssignments={routeAssignments}
        vehicleRouteRuntime={vehicleRouteRuntime}
        selectedGroundVehicleName={selectedGroundVehicleName}
        selectedAircraftName={selectedAircraftName}
        selectedDroneName={selectedDroneName}
        selectedPersonName={selectedPersonName}
        isDriverViewEnabled={isDriverViewEnabled}
        isPilotViewEnabled={isPilotViewEnabled}
        isDroneViewEnabled={isDroneViewEnabled}
        isPersonViewEnabled={isPersonViewEnabled}
        onDriverViewToggle={handleDriverViewToggle}
        onPilotViewToggle={handlePilotViewToggle}
        onDroneViewToggle={handleDroneViewToggle}
        onPersonViewToggle={handlePersonViewToggle}
      />
      <MapStylePanel
        activeStyle={activeStyle}
        mapStyleOptions={mapStyleOptions}
        isLineDrawingEnabled={isLineDrawingEnabled}
        onStyleChange={setActiveStyle}
        onLineStringToggle={() => setIsLineDrawingEnabled((prev) => !prev)}
      />
      {activeStyle === "obstruction3d" && (
        <InspectionPanel
          inspectionInfo={inspectionInfo}
          inspectionDirectionButtons={inspectionDirectionButtons}
          onDirectionClick={onFocusInspectionDirection}
        />
      )}
      {tileMeshError && <div className="tileMeshWarning">{tileMeshError}</div>}
      {activeStyle === "tilemesh" && <div className="split-label right">3D Tiles<br />Mesh</div>}
      <CursorCoordinates cursorCoordinates={cursorCoordinates} />
    </div>
  );
}

export default App;
