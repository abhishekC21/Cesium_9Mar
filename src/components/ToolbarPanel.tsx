import { ModelOption, RouteAssignment, SavedRoute, VehicleOption } from "../types/appTypes";

type Props = {
  activeModel: ModelOption;
<<<<<<< HEAD
  activeStyle: string;
=======
>>>>>>> 13dea999a689e16ed460519c1d2b427bb2bee168
  maxFormationOffset: number;
  modelOptions: ModelOption[];
  selectedDroneName: string;
  selectedAircraftName: string;
  selectedGroundVehicleName: string;
  selectedPersonName: string;
  droneListOptions: VehicleOption[];
  aircraftListOptions: VehicleOption[];
  groundVehicleListOptions: VehicleOption[];
  personListOptions: VehicleOption[];
  savedRoutes: SavedRoute[];
  selectedRouteName: string;
  routeAssignments: Record<string, RouteAssignment>;
  groundVehicleSpeedKmh: string;
  personSpeedKmh: string;
<<<<<<< HEAD
  groundDestinationLat: string;
  groundDestinationLon: string;
  groundDestinationError: string | null;
  isAssigningDestination: boolean;
=======
>>>>>>> 13dea999a689e16ed460519c1d2b427bb2bee168
  onModelChange: (modelText: string) => void;
  onVehicleChange: (name: string) => void;
  onRouteSelectChange: (name: string) => void;
  onGroundVehicleSpeedChange: (value: string) => void;
  onPersonSpeedChange: (value: string) => void;
<<<<<<< HEAD
  onGroundDestinationLatChange: (value: string) => void;
  onGroundDestinationLonChange: (value: string) => void;
=======
>>>>>>> 13dea999a689e16ed460519c1d2b427bb2bee168
  onAssignRoute: () => void;
};

const ToolbarPanel = ({
  activeModel,
<<<<<<< HEAD
  activeStyle,
=======
>>>>>>> 13dea999a689e16ed460519c1d2b427bb2bee168
  maxFormationOffset,
  modelOptions,
  selectedDroneName,
  selectedAircraftName,
  selectedGroundVehicleName,
  selectedPersonName,
  droneListOptions,
  aircraftListOptions,
  groundVehicleListOptions,
  personListOptions,
  savedRoutes,
  selectedRouteName,
  routeAssignments,
  groundVehicleSpeedKmh,
  personSpeedKmh,
<<<<<<< HEAD
  groundDestinationLat,
  groundDestinationLon,
  groundDestinationError,
  isAssigningDestination,
=======
>>>>>>> 13dea999a689e16ed460519c1d2b427bb2bee168
  onModelChange,
  onVehicleChange,
  onRouteSelectChange,
  onGroundVehicleSpeedChange,
  onPersonSpeedChange,
<<<<<<< HEAD
  onGroundDestinationLatChange,
  onGroundDestinationLonChange,
=======
>>>>>>> 13dea999a689e16ed460519c1d2b427bb2bee168
  onAssignRoute,
}: Props) => {
  const selectedVehicleName =
    activeModel.text === "Drone"
      ? selectedDroneName
      : activeModel.text === "Aircraft"
        ? selectedAircraftName
        : activeModel.text === "Ground Vehicle"
          ? selectedGroundVehicleName
          : selectedPersonName;
<<<<<<< HEAD
  const isRoadRoutingStyle = activeStyle === "base" || activeStyle === "satellite" || activeStyle === "obstruction3d";
  const hasDestination = groundDestinationLat.trim() !== "" && groundDestinationLon.trim() !== "";
  const canAssign =
    (activeModel.text === "Ground Vehicle" && isRoadRoutingStyle && hasDestination) || Boolean(selectedRouteName);
=======
>>>>>>> 13dea999a689e16ed460519c1d2b427bb2bee168

  return (
    <div id="toolbar">
      <label htmlFor="modelSelect">3D Models</label>
      <div className="modelSelectWrapper">
        <select id="modelSelect" value={activeModel.text} onChange={(event) => onModelChange(event.target.value)}>
          {modelOptions.map((option) => (
            <option key={option.text} value={option.text}>
              {option.text}
            </option>
          ))}
        </select>
      </div>
      {activeModel.text !== "Person 3D Model" && (
        <p className="droneHeightText">
          {activeModel.text} Height: <strong>{activeModel.height} m</strong> (formation range: {activeModel.height} m -{" "}
          {activeModel.height + maxFormationOffset} m)
        </p>
      )}
      {(activeModel.text === "Drone" ||
        activeModel.text === "Aircraft" ||
        activeModel.text === "Ground Vehicle" ||
        activeModel.text === "Person 3D Model") && (
        <>
          <label htmlFor="vehicleSelect">
            {activeModel.text === "Drone"
              ? "Drone List"
              : activeModel.text === "Aircraft"
                ? "Aircraft List"
                : activeModel.text === "Ground Vehicle"
                  ? "Ground Vehicle List"
                  : "Person List"}
          </label>
          <div className="modelSelectWrapper">
            <select id="vehicleSelect" value={selectedVehicleName} onChange={(event) => onVehicleChange(event.target.value)}>
              {activeModel.text === "Drone"
                ? droneListOptions.map((droneOption) => (
                    <option key={droneOption.name} value={droneOption.name}>
                      {droneOption.label}
                    </option>
                  ))
                : activeModel.text === "Aircraft"
                  ? aircraftListOptions.map((aircraftOption) => (
                      <option key={aircraftOption.name} value={aircraftOption.name}>
                        {aircraftOption.label}
                      </option>
                    ))
                : activeModel.text === "Ground Vehicle"
                  ? groundVehicleListOptions.map((groundOption) => (
                        <option key={groundOption.name} value={groundOption.name}>
                          {groundOption.label}
                        </option>
                      ))
                  : personListOptions.map((personOption) => (
                      <option key={personOption.name} value={personOption.name}>
                        {personOption.label}
                      </option>
                    ))}
            </select>
          </div>
          <label htmlFor="routeSelect">LineString List</label>
          <div className="modelSelectWrapper">
            <select
              id="routeSelect"
              value={selectedRouteName}
              onChange={(event) => onRouteSelectChange(event.target.value)}
              disabled={savedRoutes.length === 0}
            >
              {savedRoutes.length === 0 ? (
                <option value="">No line string drawn yet</option>
              ) : (
                savedRoutes.map((route) => (
                  <option key={route.name} value={route.name}>
                    {route.name} | {route.coordinatesSummary}
                  </option>
                ))
              )}
            </select>
          </div>
          {(activeModel.text === "Ground Vehicle" || activeModel.text === "Person 3D Model") && (
            <>
              <label htmlFor="groundVehicleSpeed">
                {activeModel.text === "Ground Vehicle" ? "Ground Speed (km/h)" : "Walking Speed (km/h)"}
              </label>
              <input
                id="groundVehicleSpeed"
                className="speedInput"
                type="number"
                min={activeModel.text === "Ground Vehicle" ? "2" : "1"}
                max="140"
                step="1"
                value={activeModel.text === "Ground Vehicle" ? groundVehicleSpeedKmh : personSpeedKmh}
                onChange={(event) => {
                  if (activeModel.text === "Ground Vehicle") {
                    onGroundVehicleSpeedChange(event.target.value);
                  } else {
                    onPersonSpeedChange(event.target.value);
                  }
                }}
              />
            </>
          )}
<<<<<<< HEAD
          {activeModel.text === "Ground Vehicle" && isRoadRoutingStyle && (
            <>
              <label htmlFor="destinationLat">Destination Latitude</label>
              <input
                id="destinationLat"
                className="speedInput destinationInput"
                type="number"
                step="0.000001"
                value={groundDestinationLat}
                onChange={(event) => onGroundDestinationLatChange(event.target.value)}
                placeholder="e.g. 12.9716"
              />
              <label htmlFor="destinationLon">Destination Longitude</label>
              <input
                id="destinationLon"
                className="speedInput destinationInput"
                type="number"
                step="0.000001"
                value={groundDestinationLon}
                onChange={(event) => onGroundDestinationLonChange(event.target.value)}
                placeholder="e.g. 77.5946"
              />
              <p className="destinationHint">Tip: Click the map to auto-fill destination coordinates.</p>
              {groundDestinationError && <p className="destinationError">{groundDestinationError}</p>}
            </>
          )}
          <button type="button" className="assignBtn" disabled={!canAssign || isAssigningDestination} onClick={onAssignRoute}>
            {isAssigningDestination ? "Assigning..." : "Assign"}
=======
          <button type="button" className="assignBtn" disabled={!selectedRouteName} onClick={onAssignRoute}>
            Assign
>>>>>>> 13dea999a689e16ed460519c1d2b427bb2bee168
          </button>
          {routeAssignments[selectedVehicleName] && (
            <p className="routeAssignmentText">
              {selectedVehicleName} assigned to {routeAssignments[selectedVehicleName].routeName}
            </p>
          )}
        </>
      )}
    </div>
  );
};

export default ToolbarPanel;
