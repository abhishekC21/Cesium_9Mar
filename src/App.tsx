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
<<<<<<< HEAD
import { useGroundDestinationPickEffect } from "./hooks/useGroundDestinationPickEffect";
import { buildRoadRoute } from "./managers/RoadRouteManager";
=======
>>>>>>> 13dea999a689e16ed460519c1d2b427bb2bee168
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
<<<<<<< HEAD
  const destinationPickHandlerRef = useRef<Cesium.ScreenSpaceEventHandler | null>(null);
=======
>>>>>>> 13dea999a689e16ed460519c1d2b427bb2bee168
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
<<<<<<< HEAD
  const [groundDestinationLat, setGroundDestinationLat] = useState("");
  const [groundDestinationLon, setGroundDestinationLon] = useState("");
  const [groundDestinationError, setGroundDestinationError] = useState<string | null>(null);
  const [isAssigningDestination, setIsAssigningDestination] = useState(false);
  const [vehicleRouteRuntime, setVehicleRouteRuntime] = useState<Record<string, VehicleRouteRuntime>>({});
  const [styleAppliedVersion, setStyleAppliedVersion] = useState(0);
  const [isMapStyleOpen, setIsMapStyleOpen] = useState(true);
=======
  const [vehicleRouteRuntime, setVehicleRouteRuntime] = useState<Record<string, VehicleRouteRuntime>>({});
  const [styleAppliedVersion, setStyleAppliedVersion] = useState(0);
>>>>>>> 13dea999a689e16ed460519c1d2b427bb2bee168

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
<<<<<<< HEAD
    setDestinationCoordinates: ({ lat, lon }) => {
      setGroundDestinationLat(lat);
      setGroundDestinationLon(lon);
      setGroundDestinationError(null);
    },
    getActiveModelText: () => activeModel.text,
=======
>>>>>>> 13dea999a689e16ed460519c1d2b427bb2bee168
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

<<<<<<< HEAD
  useGroundDestinationPickEffect({
    viewerRef,
    destinationPickHandlerRef,
    activeModel,
    activeStyle,
    isLineDrawingEnabled,
    onDestinationPicked: ({ lat, lon }) => {
      setGroundDestinationLat(lat);
      setGroundDestinationLon(lon);
      setGroundDestinationError(null);
    },
  });

=======
>>>>>>> 13dea999a689e16ed460519c1d2b427bb2bee168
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

<<<<<<< HEAD
  const parseNumber = (value: string) => {
    const parsed = Number.parseFloat(value);
    return Number.isFinite(parsed) ? parsed : null;
  };

  const getDestinationValues = () => {
    const lat = parseNumber(groundDestinationLat);
    const lon = parseNumber(groundDestinationLon);
    if (lat === null || lon === null) {
      setGroundDestinationError("Enter valid numeric coordinates.");
      return null;
    }
    if (lat < -90 || lat > 90) {
      setGroundDestinationError("Latitude must be between -90 and 90.");
      return null;
    }
    if (lon < -180 || lon > 180) {
      setGroundDestinationError("Longitude must be between -180 and 180.");
      return null;
    }
    return { lat, lon };
  };

  const assignGroundVehicleToDestination = async (speedKmh: number) => {
    const viewer = viewerRef.current;
    if (!viewer) {
      setGroundDestinationError("Viewer not ready.");
      return;
    }
    const destination = getDestinationValues();
    if (!destination) {
      return;
    }
    const targetName = selectedGroundVehicleNameRef.current;
    const movingEntity = viewer.entities.values.find((entity) => entity.name === targetName);
    const now = Cesium.JulianDate.now();
    const currentPosition = movingEntity?.position?.getValue(now);
    if (!currentPosition) {
      setGroundDestinationError("Unable to read current vehicle position.");
      return;
    }

    const cartographic = Cesium.Cartographic.fromCartesian(currentPosition);
    const start = {
      lat: Cesium.Math.toDegrees(cartographic.latitude),
      lon: Cesium.Math.toDegrees(cartographic.longitude),
    };

    setIsAssigningDestination(true);
    setGroundDestinationError(null);
    try {
      const nextRouteIndex = routeCounterRef.current + 1;
      const route = await buildRoadRoute(viewer, nextRouteIndex, start, destination);
      routeCounterRef.current = nextRouteIndex;
      setSavedRoutes((prev) => [...prev, route]);
      setSelectedRouteName(route.name);
      routeProgressRef.current[targetName] = 0;
      const speedMps = Math.max((speedKmh || (GROUND_ROUTE_SPEED_METERS_PER_SECOND * 3.6)) / 3.6, 0.5);
      setRouteAssignments((prev) => ({ ...prev, [targetName]: { routeName: route.name, speedMps } }));
      if (route.positions.length > 0 && movingEntity) {
        movingEntity.position = new Cesium.ConstantPositionProperty(route.positions[0]);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to calculate road route.";
      setGroundDestinationError(message);
    } finally {
      setIsAssigningDestination(false);
    }
  };

  const isRoadRoutingStyle = activeStyle === "base" || activeStyle === "satellite" || activeStyle === "obstruction3d";
  const hasDestinationValues = groundDestinationLat.trim() !== "" && groundDestinationLon.trim() !== "";

=======
>>>>>>> 13dea999a689e16ed460519c1d2b427bb2bee168
  return (
    <div className="appRoot">
      <div id="cesiumContainer" ref={containerRef} className="fullSize" />
      {loading && <LoadingOverlay />}
      <ToolbarPanel
        activeModel={activeModel}
<<<<<<< HEAD
        activeStyle={activeStyle}
=======
>>>>>>> 13dea999a689e16ed460519c1d2b427bb2bee168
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
<<<<<<< HEAD
        groundDestinationLat={groundDestinationLat}
        groundDestinationLon={groundDestinationLon}
        groundDestinationError={groundDestinationError}
        isAssigningDestination={isAssigningDestination}
=======
>>>>>>> 13dea999a689e16ed460519c1d2b427bb2bee168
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
<<<<<<< HEAD
        onGroundDestinationLatChange={(value) => {
          setGroundDestinationLat(value);
          setGroundDestinationError(null);
        }}
        onGroundDestinationLonChange={(value) => {
          setGroundDestinationLon(value);
          setGroundDestinationError(null);
        }}
        onAssignRoute={() => {
          const groundSpeed = Number(groundVehicleSpeedKmh);
          if (
            activeModel.text === "Ground Vehicle" &&
            isRoadRoutingStyle &&
            hasDestinationValues
          ) {
            void assignGroundVehicleToDestination(groundSpeed);
            return;
          }
          handleAssignRoute(Number(activeModel.text === "Person 3D Model" ? personSpeedKmh : groundVehicleSpeedKmh));
        }}
=======
        onAssignRoute={() => handleAssignRoute(Number(activeModel.text === "Person 3D Model" ? personSpeedKmh : groundVehicleSpeedKmh))}
>>>>>>> 13dea999a689e16ed460519c1d2b427bb2bee168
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
<<<<<<< HEAD
      <button
        type="button"
        className="mapStyleToggleBtn"
        aria-label="Toggle map styles"
        onClick={() => setIsMapStyleOpen((prev) => !prev)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 6.5l5-2.5 6 2.5 5-2.5v13l-5 2.5-6-2.5-5 2.5v-13z" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <path d="M9 4v13M15 6.5v13" fill="none" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      </button>
      {isMapStyleOpen && (
        <MapStylePanel
          activeStyle={activeStyle}
          mapStyleOptions={mapStyleOptions}
          isLineDrawingEnabled={isLineDrawingEnabled}
          onStyleChange={setActiveStyle}
          onLineStringToggle={() => setIsLineDrawingEnabled((prev) => !prev)}
        />
      )}
      {activeStyle === "obstruction3d" && inspectionInfo && (
=======
      <MapStylePanel
        activeStyle={activeStyle}
        mapStyleOptions={mapStyleOptions}
        isLineDrawingEnabled={isLineDrawingEnabled}
        onStyleChange={setActiveStyle}
        onLineStringToggle={() => setIsLineDrawingEnabled((prev) => !prev)}
      />
      {activeStyle === "obstruction3d" && (
>>>>>>> 13dea999a689e16ed460519c1d2b427bb2bee168
        <InspectionPanel
          inspectionInfo={inspectionInfo}
          inspectionDirectionButtons={inspectionDirectionButtons}
          onDirectionClick={onFocusInspectionDirection}
<<<<<<< HEAD
          onClose={() => setInspectionInfo(null)}
=======
>>>>>>> 13dea999a689e16ed460519c1d2b427bb2bee168
        />
      )}
      {tileMeshError && <div className="tileMeshWarning">{tileMeshError}</div>}
      {activeStyle === "tilemesh" && <div className="split-label right">3D Tiles<br />Mesh</div>}
      <CursorCoordinates cursorCoordinates={cursorCoordinates} />
    </div>
  );
}

export default App;
