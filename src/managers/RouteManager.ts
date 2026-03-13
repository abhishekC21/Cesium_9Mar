import * as Cesium from "cesium";

export const getRouteDisplayName = (index: number) => `Route ${index}`;

export const getRoadRouteDisplayName = (index: number) => `Road Route ${index}`;

export const buildRouteCoordinatesSummary = (positions: Cesium.Cartesian3[]) =>
  positions
    .map((position, pointIndex) => {
      const cartographic = Cesium.Cartographic.fromCartesian(position);
      return `P${pointIndex + 1}(${Cesium.Math.toDegrees(cartographic.latitude).toFixed(2)}, ${Cesium.Math.toDegrees(cartographic.longitude).toFixed(2)}, ${(cartographic.height ?? 0).toFixed(1)}m)`;
    })
    .join(" | ");
