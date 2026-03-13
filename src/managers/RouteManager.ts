import * as Cesium from "cesium";

export const getRouteDisplayName = (index: number) => `Route ${index}`;

<<<<<<< HEAD
export const getRoadRouteDisplayName = (index: number) => `Road Route ${index}`;

=======
>>>>>>> 13dea999a689e16ed460519c1d2b427bb2bee168
export const buildRouteCoordinatesSummary = (positions: Cesium.Cartesian3[]) =>
  positions
    .map((position, pointIndex) => {
      const cartographic = Cesium.Cartographic.fromCartesian(position);
      return `P${pointIndex + 1}(${Cesium.Math.toDegrees(cartographic.latitude).toFixed(2)}, ${Cesium.Math.toDegrees(cartographic.longitude).toFixed(2)}, ${(cartographic.height ?? 0).toFixed(1)}m)`;
    })
    .join(" | ");
