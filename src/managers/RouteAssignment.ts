import * as Cesium from "cesium";

const densifyRoute = (positions: Cesium.Cartesian3[]) => {
  const cartographics: Cesium.Cartographic[] = [];
  const stepMeters = 8;

  for (let i = 0; i < positions.length; i += 1) {
    const current = Cesium.Cartographic.fromCartesian(positions[i]);
    cartographics.push(new Cesium.Cartographic(current.longitude, current.latitude, 0));

    if (i >= positions.length - 1) {
      continue;
    }

    const next = Cesium.Cartographic.fromCartesian(positions[i + 1]);
    const geodesic = new Cesium.EllipsoidGeodesic(current, next);
    const segmentDistance = geodesic.surfaceDistance;
    const steps = Math.max(1, Math.floor(segmentDistance / stepMeters));

    for (let step = 1; step < steps; step += 1) {
      const interpolated = geodesic.interpolateUsingFraction(step / steps);
      cartographics.push(new Cesium.Cartographic(interpolated.longitude, interpolated.latitude, 0));
    }
  }

  return cartographics;
};

export const buildSampledPersonRoute = async (
  viewer: Cesium.Viewer,
  positions: Cesium.Cartesian3[],
  start: Cesium.JulianDate,
  speedMetersPerSecond: number,
) => {
  const denseCartographics = densifyRoute(positions);
  let sampledCartographics = denseCartographics;

  if (!(viewer.terrainProvider instanceof Cesium.EllipsoidTerrainProvider)) {
    try {
      sampledCartographics = await Cesium.sampleTerrainMostDetailed(
        viewer.terrainProvider,
        denseCartographics.map((point) => Cesium.Cartographic.clone(point)),
      );
    } catch {
      sampledCartographics = denseCartographics;
    }
  }

  const sampledPosition = new Cesium.SampledPositionProperty();
  let elapsedSeconds = 0;

  for (let i = 0; i < sampledCartographics.length; i += 1) {
    if (i > 0) {
      const previous = Cesium.Cartesian3.fromRadians(
        sampledCartographics[i - 1].longitude,
        sampledCartographics[i - 1].latitude,
        sampledCartographics[i - 1].height ?? 0,
      );
      const current = Cesium.Cartesian3.fromRadians(
        sampledCartographics[i].longitude,
        sampledCartographics[i].latitude,
        sampledCartographics[i].height ?? 0,
      );
      const segmentDistance = Cesium.Cartesian3.distance(previous, current);
      elapsedSeconds += segmentDistance / Math.max(speedMetersPerSecond, 0.1);
    }

    const sampleTime = Cesium.JulianDate.addSeconds(start, elapsedSeconds, new Cesium.JulianDate());
    const samplePosition = Cesium.Cartesian3.fromRadians(
      sampledCartographics[i].longitude,
      sampledCartographics[i].latitude,
      (sampledCartographics[i].height ?? 0) + 0.05,
    );
    sampledPosition.addSample(sampleTime, samplePosition);
  }

  sampledPosition.setInterpolationOptions({
    interpolationAlgorithm: Cesium.LinearApproximation,
    interpolationDegree: 1,
  });
  sampledPosition.forwardExtrapolationType = Cesium.ExtrapolationType.HOLD;
  sampledPosition.backwardExtrapolationType = Cesium.ExtrapolationType.HOLD;

  const stop = Cesium.JulianDate.addSeconds(start, elapsedSeconds, new Cesium.JulianDate());
  return { sampledPosition, stop };
};
