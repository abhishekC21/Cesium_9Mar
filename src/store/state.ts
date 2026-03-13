import { InspectionInfo, MapStyleId, RouteAssignment, SavedRoute } from "../types/appTypes";

export type AppState = {
  loading: boolean;
  activeModelText: string;
  activeStyle: MapStyleId;
  isLineDrawingEnabled: boolean;
  tileMeshError: string | null;
  selectedDroneName: string;
  selectedAircraftName: string;
  selectedGroundVehicleName: string;
  selectedPersonName: string;
  savedRoutes: SavedRoute[];
  selectedRouteName: string;
  routeAssignments: Record<string, RouteAssignment>;
  isDriverViewEnabled: boolean;
  isPilotViewEnabled: boolean;
  isDroneViewEnabled: boolean;
  inspectionInfo: InspectionInfo | null;
  cursorCoordinates: { lat: number; lon: number } | null;
};

export const initialAppState: AppState = {
  loading: true,
  activeModelText: "Drone",
  activeStyle: "base",
  isLineDrawingEnabled: false,
  tileMeshError: null,
  selectedDroneName: "D1",
  selectedAircraftName: "A1",
  selectedGroundVehicleName: "G1",
  selectedPersonName: "P1",
  savedRoutes: [],
  selectedRouteName: "",
  routeAssignments: {},
  isDriverViewEnabled: false,
  isPilotViewEnabled: false,
  isDroneViewEnabled: false,
  inspectionInfo: null,
  cursorCoordinates: null,
};
