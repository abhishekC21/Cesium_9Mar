import { MapStyleId, MapStyleOption } from "../types/appTypes";

type Props = {
  activeStyle: MapStyleId;
  mapStyleOptions: MapStyleOption[];
  isLineDrawingEnabled: boolean;
  disableLineStringToggle?: boolean;
  onStyleChange: (style: MapStyleId) => void;
  onLineStringToggle: () => void;
};

const MapStylePanel = ({
  activeStyle,
  mapStyleOptions,
  isLineDrawingEnabled,
  disableLineStringToggle = false,
  onStyleChange,
  onLineStringToggle,
}: Props) => (
  <div id="stylePanel">
    <label>Map Styles</label>
    <div className="styleButtons">
      {mapStyleOptions.map((styleOption) => (
        <button
          key={styleOption.id}
          type="button"
          className={styleOption.id === activeStyle ? "styleBtn active" : "styleBtn"}
          onClick={() => onStyleChange(styleOption.id)}
        >
          {styleOption.label}
        </button>
      ))}
    </div>
    <button
      type="button"
      className={isLineDrawingEnabled ? "styleBtn active drawToggle" : "styleBtn drawToggle"}
      onClick={onLineStringToggle}
      disabled={disableLineStringToggle}
    >
      {disableLineStringToggle ? "LineString disabled for Person mode" : isLineDrawingEnabled ? "Disable LineString" : "Draw LineString"}
    </button>
  </div>
);

export default MapStylePanel;
