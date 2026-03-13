type Props = {
  cursorCoordinates: { lat: number; lon: number } | null;
};

const CursorCoordinates = ({ cursorCoordinates }: Props) => (
  <div id="cursorCoordinates">
    {cursorCoordinates
      ? `Lat: ${cursorCoordinates.lat.toFixed(2)} | Lon: ${cursorCoordinates.lon.toFixed(2)}`
      : "Lat: -- | Lon: --"}
  </div>
);

export default CursorCoordinates;
