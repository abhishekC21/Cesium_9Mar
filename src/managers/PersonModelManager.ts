import * as Cesium from "cesium";

export type PersonOption = {
  name: string;
  lat: number;
  lon: number;
  height: number;
  label: string;
};

// Spawn points are near mountain roads around Ladakh for clear terrain context.
export const PERSON_SPAWN_POINTS: Array<{ lat: number; lon: number }> = [
  { lat: 34.0652, lon: 77.5788 },
  { lat: 34.0601, lon: 77.5865 },
  { lat: 34.0557, lon: 77.5941 },
];

export const personListOptions: PersonOption[] = PERSON_SPAWN_POINTS.map((point, index) => ({
  name: `P${index + 1}`,
  lat: point.lat,
  lon: point.lon,
  height: 0,
  label: `Person ${index + 1} | Lat: ${point.lat.toFixed(4)}, Lon: ${point.lon.toFixed(4)}`,
}));

export const addPersonEntities = (
  viewer: Cesium.Viewer,
  personModelUri: string,
  headingDegrees = 0,
) => {
  personListOptions.forEach((person) => {
    const personPosition = Cesium.Cartesian3.fromDegrees(person.lon, person.lat, 0);
    const orientation = Cesium.Transforms.headingPitchRollQuaternion(
      personPosition,
      new Cesium.HeadingPitchRoll(Cesium.Math.toRadians(headingDegrees), 0, 0),
    );

    viewer.entities.add({
      name: person.name,
      position: personPosition,
      orientation,
      model: {
        uri: personModelUri,
        minimumPixelSize: 48,
        maximumScale: 120,
        scale: 1,
        heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
      },
      label: {
        text: person.name.replace("P", "Person "),
        fillColor: Cesium.Color.WHITE,
        outlineColor: Cesium.Color.BLACK,
        outlineWidth: 3,
        style: Cesium.LabelStyle.FILL_AND_OUTLINE,
        pixelOffset: new Cesium.Cartesian2(0, -30),
        verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
        scale: 0.62,
      },
    });
  });
};
