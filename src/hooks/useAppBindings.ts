import { useCallback } from "react";
import { useAppDispatch, useAppSelector } from "../store/store";
import { MapStyleId, ModelOption, RouteAssignment, SavedRoute } from "../types/appTypes";
import { modelOptions } from "../constants/appConfig";

export const useAppBindings = () => {
  const dispatch = useAppDispatch();

  const loading = useAppSelector((state) => state.loading);
  const activeModelText = useAppSelector((state) => state.activeModelText);
  const activeStyle = useAppSelector((state) => state.activeStyle);
  const isLineDrawingEnabled = useAppSelector((state) => state.isLineDrawingEnabled);
  const tileMeshError = useAppSelector((state) => state.tileMeshError);
  const selectedDroneName = useAppSelector((state) => state.selectedDroneName);
  const selectedAircraftName = useAppSelector((state) => state.selectedAircraftName);
  const selectedGroundVehicleName = useAppSelector((state) => state.selectedGroundVehicleName);
  const selectedPersonName = useAppSelector((state) => state.selectedPersonName);
  const savedRoutes = useAppSelector((state) => state.savedRoutes);
  const selectedRouteName = useAppSelector((state) => state.selectedRouteName);
  const routeAssignments = useAppSelector((state) => state.routeAssignments);
  const isDriverViewEnabled = useAppSelector((state) => state.isDriverViewEnabled);
  const isPilotViewEnabled = useAppSelector((state) => state.isPilotViewEnabled);
  const isDroneViewEnabled = useAppSelector((state) => state.isDroneViewEnabled);
  const inspectionInfo = useAppSelector((state) => state.inspectionInfo);
  const cursorCoordinates = useAppSelector((state) => state.cursorCoordinates);

  const activeModel = modelOptions.find((option) => option.text === activeModelText) ?? modelOptions[1];

  const setLoading = useCallback((value: boolean) => {
    dispatch({ type: "setLoading", payload: value });
  }, [dispatch]);
  const setActiveModel = useCallback((value: ModelOption) => {
    dispatch({ type: "setActiveModelText", payload: value.text });
  }, [dispatch]);
  const setActiveStyle = useCallback((value: MapStyleId) => {
    dispatch({ type: "setActiveStyle", payload: value });
  }, [dispatch]);
  const setIsLineDrawingEnabled = useCallback((value: boolean | ((prev: boolean) => boolean)) => {
    const nextValue = typeof value === "function" ? value(isLineDrawingEnabled) : value;
    dispatch({ type: "setIsLineDrawingEnabled", payload: nextValue });
  }, [dispatch, isLineDrawingEnabled]);
  const setTileMeshError = useCallback((value: string | null) => {
    dispatch({ type: "setTileMeshError", payload: value });
  }, [dispatch]);
  const setSelectedDroneName = useCallback((value: string) => {
    dispatch({ type: "setSelectedDroneName", payload: value });
  }, [dispatch]);
  const setSelectedAircraftName = useCallback((value: string) => {
    dispatch({ type: "setSelectedAircraftName", payload: value });
  }, [dispatch]);
  const setSelectedGroundVehicleName = useCallback((value: string) => {
    dispatch({ type: "setSelectedGroundVehicleName", payload: value });
  }, [dispatch]);
  const setSelectedPersonName = useCallback((value: string) => {
    dispatch({ type: "setSelectedPersonName", payload: value });
  }, [dispatch]);
  const setSavedRoutes = useCallback((value: SavedRoute[] | ((prev: SavedRoute[]) => SavedRoute[])) => {
    const nextValue = typeof value === "function" ? value(savedRoutes) : value;
    dispatch({ type: "setSavedRoutes", payload: nextValue });
  }, [dispatch, savedRoutes]);
  const setSelectedRouteName = useCallback((value: string) => {
    dispatch({ type: "setSelectedRouteName", payload: value });
  }, [dispatch]);
  const setRouteAssignments = useCallback((value: Record<string, RouteAssignment> | ((prev: Record<string, RouteAssignment>) => Record<string, RouteAssignment>)) => {
    const nextValue = typeof value === "function" ? value(routeAssignments) : value;
    dispatch({ type: "setRouteAssignments", payload: nextValue });
  }, [dispatch, routeAssignments]);
  const setIsDriverViewEnabled = useCallback((value: boolean | ((prev: boolean) => boolean)) => {
    const nextValue = typeof value === "function" ? value(isDriverViewEnabled) : value;
    dispatch({ type: "setIsDriverViewEnabled", payload: nextValue });
  }, [dispatch, isDriverViewEnabled]);
  const setIsPilotViewEnabled = useCallback((value: boolean | ((prev: boolean) => boolean)) => {
    const nextValue = typeof value === "function" ? value(isPilotViewEnabled) : value;
    dispatch({ type: "setIsPilotViewEnabled", payload: nextValue });
  }, [dispatch, isPilotViewEnabled]);
  const setIsDroneViewEnabled = useCallback((value: boolean | ((prev: boolean) => boolean)) => {
    const nextValue = typeof value === "function" ? value(isDroneViewEnabled) : value;
    dispatch({ type: "setIsDroneViewEnabled", payload: nextValue });
  }, [dispatch, isDroneViewEnabled]);
  const setInspectionInfo = useCallback((value: typeof inspectionInfo) => {
    dispatch({ type: "setInspectionInfo", payload: value });
  }, [dispatch]);
  const setCursorCoordinates = useCallback((value: { lat: number; lon: number } | null) => {
    dispatch({ type: "setCursorCoordinates", payload: value });
  }, [dispatch]);

  return {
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
  };
};
