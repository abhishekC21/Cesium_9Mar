import { DirectionOption, InspectionInfo } from "../types/appTypes";

type Props = {
  inspectionInfo: InspectionInfo | null;
  inspectionDirectionButtons: DirectionOption[];
  onDirectionClick: (heading: number) => void;
};

const InspectionPanel = ({
  inspectionInfo,
  inspectionDirectionButtons,
  onDirectionClick,
}: Props) => (
  <div id="inspectionPanel">
    <label>Object Inspection</label>
    <p className="inspectionHint">Click a building or mountain to highlight and inspect.</p>
    <p className="inspectionMetrics">
      Type: {inspectionInfo?.kind ?? "--"}
      <br />
      Height: {inspectionInfo ? `${inspectionInfo.height.toFixed(1)} m` : "--"}
      <br />
      Length: {inspectionInfo ? `${inspectionInfo.length.toFixed(1)} m` : "--"}
      <br />
      Breadth: {inspectionInfo ? `${inspectionInfo.breadth.toFixed(1)} m` : "--"}
      <br />
      Lat: {inspectionInfo ? inspectionInfo.latitude.toFixed(6) : "--"}
      <br />
      Lon: {inspectionInfo ? inspectionInfo.longitude.toFixed(6) : "--"}
    </p>
    <div className="directionButtons">
      {inspectionDirectionButtons.map((direction) => (
        <button
          key={direction.key}
          type="button"
          className="styleBtn"
          disabled={!inspectionInfo}
          onClick={() => onDirectionClick(direction.heading)}
        >
          {direction.key}
        </button>
      ))}
    </div>
  </div>
);

export default InspectionPanel;
