type Props = {
  isVisible: boolean;
  isDrawing: boolean;
  routeReady: boolean;
  isPersonViewEnabled: boolean;
  onRedrawRoute: () => void;
  onEnablePersonView: () => void;
  onEnableMapView: () => void;
};

const PersonViewPanel = ({
  isVisible,
  isDrawing,
  routeReady,
  isPersonViewEnabled,
  onRedrawRoute,
  onEnablePersonView,
  onEnableMapView,
}: Props) => {
  if (!isVisible) {
    return null;
  }

  return (
    <div id="personViewPanel">
      <p className="personHint">
        {isDrawing
          ? "Draw route with left click. Finish with right click or double click."
          : "Route ready. Person starts walking automatically."}
      </p>
      <button type="button" className="driverViewBtn" onClick={onRedrawRoute}>
        Redraw Route
      </button>
      <button
        type="button"
        className={isPersonViewEnabled ? "driverViewBtn active" : "driverViewBtn"}
        onClick={onEnablePersonView}
        disabled={!routeReady}
      >
        Person View
      </button>
      <button type="button" className="driverViewBtn" onClick={onEnableMapView}>
        Map View
      </button>
    </div>
  );
};

export default PersonViewPanel;
