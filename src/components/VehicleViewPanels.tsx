import { RouteAssignment, VehicleRouteRuntime } from "../types/appTypes";

type Props = {
  activeModelText: string;
  routeAssignments: Record<string, RouteAssignment>;
  vehicleRouteRuntime: Record<string, VehicleRouteRuntime>;
  selectedGroundVehicleName: string;
  selectedAircraftName: string;
  selectedDroneName: string;
  selectedPersonName: string;
  isDriverViewEnabled: boolean;
  isPilotViewEnabled: boolean;
  isDroneViewEnabled: boolean;
  isPersonViewEnabled: boolean;
  onDriverViewToggle: () => void;
  onPilotViewToggle: () => void;
  onDroneViewToggle: () => void;
  onPersonViewToggle: () => void;
};

const VehicleViewPanels = ({
  activeModelText,
  routeAssignments,
  vehicleRouteRuntime,
  selectedGroundVehicleName,
  selectedAircraftName,
  selectedDroneName,
  selectedPersonName,
  isDriverViewEnabled,
  isPilotViewEnabled,
  isDroneViewEnabled,
  isPersonViewEnabled,
  onDriverViewToggle,
  onPilotViewToggle,
  onDroneViewToggle,
  onPersonViewToggle,
}: Props) => {
  const selectedGroundRuntime = vehicleRouteRuntime[selectedGroundVehicleName];

  return (
    <>
      {activeModelText === "Ground Vehicle" && routeAssignments[selectedGroundVehicleName] && (
        <div id="driverViewPanel">
          {selectedGroundRuntime && (
            <div className="routeRuntimeCard">
              <p className="routeRuntimeText">
                {selectedGroundVehicleName} on {selectedGroundRuntime.routeName}
              </p>
              <p className="routeRuntimeText">
                Speed {selectedGroundRuntime.speedKmh.toFixed(0)} km/h
              </p>
              <p className="routeRuntimeText">
                ETA {selectedGroundRuntime.etaLabel}
              </p>
              <p className="routeRuntimeText">
                Remaining {(selectedGroundRuntime.remainingDistanceMeters / 1000).toFixed(2)} km
              </p>
            </div>
          )}
          <button
            type="button"
            className={isDriverViewEnabled ? "driverViewBtn active" : "driverViewBtn"}
            onClick={onDriverViewToggle}
          >
            {isDriverViewEnabled ? "Exit Driver View" : "Driver View"}
          </button>
        </div>
      )}
      {activeModelText === "Person 3D Model" && routeAssignments[selectedPersonName] && (
        <div id="personViewPanel">
          {vehicleRouteRuntime[selectedPersonName] && (
            <div className="routeRuntimeCard">
              <p className="routeRuntimeText">
                {selectedPersonName} on {vehicleRouteRuntime[selectedPersonName].routeName}
              </p>
              <p className="routeRuntimeText">
                Speed {vehicleRouteRuntime[selectedPersonName].speedKmh.toFixed(1)} km/h
              </p>
              <p className="routeRuntimeText">
                ETA {vehicleRouteRuntime[selectedPersonName].etaLabel}
              </p>
              <p className="routeRuntimeText">
                Remaining {(vehicleRouteRuntime[selectedPersonName].remainingDistanceMeters / 1000).toFixed(2)} km
              </p>
            </div>
          )}
          <button
            type="button"
            className={isPersonViewEnabled ? "driverViewBtn active" : "driverViewBtn"}
            onClick={onPersonViewToggle}
          >
            {isPersonViewEnabled ? "Exit Person View" : "Person View"}
          </button>
        </div>
      )}
      {activeModelText === "Aircraft" && routeAssignments[selectedAircraftName] && (
        <div id="pilotViewPanel">
          <button
            type="button"
            className={isPilotViewEnabled ? "driverViewBtn active" : "driverViewBtn"}
            onClick={onPilotViewToggle}
          >
            {isPilotViewEnabled ? "Exit Pilot View" : "Pilot View"}
          </button>
        </div>
      )}
      {activeModelText === "Drone" && routeAssignments[selectedDroneName] && (
        <div id="droneViewPanel">
          <button
            type="button"
            className={isDroneViewEnabled ? "driverViewBtn active" : "driverViewBtn"}
            onClick={onDroneViewToggle}
          >
            {isDroneViewEnabled ? "Exit Drone View" : "Drone View"}
          </button>
        </div>
      )}
    </>
  );
};

export default VehicleViewPanels;
