import { AppState } from "./state";
import { InspectionInfo, MapStyleId, RouteAssignment, SavedRoute } from "../types/appTypes";

export type AppAction =
  | { type: "setLoading"; payload: boolean }
  | { type: "setActiveModelText"; payload: string }
  | { type: "setActiveStyle"; payload: MapStyleId }
  | { type: "setIsLineDrawingEnabled"; payload: boolean }
  | { type: "setTileMeshError"; payload: string | null }
  | { type: "setSelectedDroneName"; payload: string }
  | { type: "setSelectedAircraftName"; payload: string }
  | { type: "setSelectedGroundVehicleName"; payload: string }
  | { type: "setSelectedPersonName"; payload: string }
  | { type: "setSavedRoutes"; payload: SavedRoute[] }
  | { type: "setSelectedRouteName"; payload: string }
  | { type: "setRouteAssignments"; payload: Record<string, RouteAssignment> }
  | { type: "setIsDriverViewEnabled"; payload: boolean }
  | { type: "setIsPilotViewEnabled"; payload: boolean }
  | { type: "setIsDroneViewEnabled"; payload: boolean }
  | { type: "setInspectionInfo"; payload: InspectionInfo | null }
  | { type: "setCursorCoordinates"; payload: { lat: number; lon: number } | null };

export const appReducer = (state: AppState, action: AppAction): AppState => {
  switch (action.type) {
    case "setLoading":
      return { ...state, loading: action.payload };
    case "setActiveModelText":
      return { ...state, activeModelText: action.payload };
    case "setActiveStyle":
      return { ...state, activeStyle: action.payload };
    case "setIsLineDrawingEnabled":
      return { ...state, isLineDrawingEnabled: action.payload };
    case "setTileMeshError":
      return { ...state, tileMeshError: action.payload };
    case "setSelectedDroneName":
      return { ...state, selectedDroneName: action.payload };
    case "setSelectedAircraftName":
      return { ...state, selectedAircraftName: action.payload };
    case "setSelectedGroundVehicleName":
      return { ...state, selectedGroundVehicleName: action.payload };
    case "setSelectedPersonName":
      return { ...state, selectedPersonName: action.payload };
    case "setSavedRoutes":
      return { ...state, savedRoutes: action.payload };
    case "setSelectedRouteName":
      return { ...state, selectedRouteName: action.payload };
    case "setRouteAssignments":
      return { ...state, routeAssignments: action.payload };
    case "setIsDriverViewEnabled":
      return { ...state, isDriverViewEnabled: action.payload };
    case "setIsPilotViewEnabled":
      return { ...state, isPilotViewEnabled: action.payload };
    case "setIsDroneViewEnabled":
      return { ...state, isDroneViewEnabled: action.payload };
    case "setInspectionInfo":
      return { ...state, inspectionInfo: action.payload };
    case "setCursorCoordinates":
      return { ...state, cursorCoordinates: action.payload };
    default:
      return state;
  }
};
