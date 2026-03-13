import { DirectionOption, InspectionInfo } from "../types/appTypes";

type Props = {
  inspectionInfo: InspectionInfo | null;
  inspectionDirectionButtons: DirectionOption[];
  onDirectionClick: (heading: number) => void;
  onClose: () => void;
};

const InspectionPanel = ({
  inspectionInfo,
  inspectionDirectionButtons,
  onDirectionClick,
  onClose,
}: Props) => (
  <div id="inspectionPanel">
    <div className="inspectionHeader">
      <label>Object Inspection</label>
      <button type="button" className="inspectionCloseBtn" aria-label="Close inspection" onClick={onClose}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 6l12 12M18 6l-12 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </button>
    </div>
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
    <p className="inspectionHint">Click a building or mountain to highlight and inspect.</p>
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
