import { MutableRefObject, useEffect } from "react";
import * as Cesium from "cesium";
import { PERSON_WALK_SPEED_METERS_PER_SECOND } from "../constants/appConfig";

type Params = {
  viewerRef: MutableRefObject<Cesium.Viewer | null>;
  personEntityRef: MutableRefObject<Cesium.Entity | null>;
  routeLineEntityRef: MutableRefObject<Cesium.Entity | null>;
  routePositions: Cesium.Cartesian3[];
  personModelUri: string;
  active: boolean;
  activeStyle: string;
  onRouteReady: (value: boolean) => void;
};

const buildDensePath = (positions: Cesium.Cartesian3[]) => {
  const result: Cesium.Cartographic[] = [];
  const stepMeters = 10;

  for (let i = 0; i < positions.length; i += 1) {
    const current = Cesium.Cartographic.fromCartesian(positions[i]);
    result.push(new Cesium.Cartographic(current.longitude, current.latitude, 0));

    if (i >= positions.length - 1) {
      continue;
    }

    const next = Cesium.Cartographic.fromCartesian(positions[i + 1]);
    const geodesic = new Cesium.EllipsoidGeodesic(current, next);
    const segmentDistance = geodesic.surfaceDistance;
    const steps = Math.max(1, Math.floor(segmentDistance / stepMeters));

    for (let step = 1; step < steps; step += 1) {
      const interpolated = geodesic.interpolateUsingFraction(step / steps);
      result.push(new Cesium.Cartographic(interpolated.longitude, interpolated.latitude, 0));
    }
  }

  return result;
};

export const usePersonMovementEffect = ({
  viewerRef,
  personEntityRef,
  routeLineEntityRef,
  routePositions,
  personModelUri,
  active,
  activeStyle,
  onRouteReady,
}: Params) => {
  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer) {
      return;
    }

    onRouteReady(false);

    if (personEntityRef.current) {
      viewer.entities.remove(personEntityRef.current);
      personEntityRef.current = null;
    }
    if (routeLineEntityRef.current) {
      viewer.entities.remove(routeLineEntityRef.current);
      routeLineEntityRef.current = null;
    }

    if (!active || routePositions.length < 2) {
      return;
    }

    routeLineEntityRef.current = viewer.entities.add({
      name: "Person Route",
      polyline: {
        positions: routePositions,
        width: 5,
        material: Cesium.Color.ORANGE,
        clampToGround: true,
      },
    });

    let cancelled = false;

    const animate = async () => {
      const denseCartographics = buildDensePath(routePositions);
      let terrainSamples = denseCartographics;

      if (!(viewer.terrainProvider instanceof Cesium.EllipsoidTerrainProvider)) {
        try {
          terrainSamples = await Cesium.sampleTerrainMostDetailed(viewer.terrainProvider, denseCartographics.map((point) => Cesium.Cartographic.clone(point)));
        } catch {
          terrainSamples = denseCartographics;
        }
      }

      if (cancelled) {
        return;
      }

      const start = Cesium.JulianDate.now();
      let elapsedSeconds = 0;
      const sampledPosition = new Cesium.SampledPositionProperty();

      for (let i = 0; i < terrainSamples.length; i += 1) {
        if (i > 0) {
          const previous = Cesium.Cartesian3.fromRadians(
            terrainSamples[i - 1].longitude,
            terrainSamples[i - 1].latitude,
            terrainSamples[i - 1].height ?? 0,
          );
          const current = Cesium.Cartesian3.fromRadians(
            terrainSamples[i].longitude,
            terrainSamples[i].latitude,
            terrainSamples[i].height ?? 0,
          );
          const segmentDistance = Cesium.Cartesian3.distance(previous, current);
          elapsedSeconds += segmentDistance / PERSON_WALK_SPEED_METERS_PER_SECOND;
        }

        const sampleTime = Cesium.JulianDate.addSeconds(start, elapsedSeconds, new Cesium.JulianDate());
        const height = (terrainSamples[i].height ?? 0) + 0.05;
        const samplePosition = Cesium.Cartesian3.fromRadians(terrainSamples[i].longitude, terrainSamples[i].latitude, height);
        sampledPosition.addSample(sampleTime, samplePosition);
      }

      sampledPosition.setInterpolationOptions({
        interpolationAlgorithm: Cesium.LinearApproximation,
        interpolationDegree: 1,
      });
      sampledPosition.forwardExtrapolationType = Cesium.ExtrapolationType.HOLD;
      sampledPosition.backwardExtrapolationType = Cesium.ExtrapolationType.HOLD;

      const stop = Cesium.JulianDate.addSeconds(start, elapsedSeconds, new Cesium.JulianDate());

      personEntityRef.current = viewer.entities.add({
        name: "Person Walker",
        availability: new Cesium.TimeIntervalCollection([
          new Cesium.TimeInterval({
            start,
            stop,
          }),
        ]),
        position: sampledPosition,
        orientation: new Cesium.VelocityOrientationProperty(sampledPosition),
        model: {
          uri: personModelUri,
          scale: 1,
          minimumPixelSize: 64,
          maximumScale: 200,
          heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
        },
        path: {
          resolution: 1,
          width: 2,
          material: Cesium.Color.CYAN.withAlpha(0.8),
          leadTime: 0,
          trailTime: 60,
        },
      });

      viewer.clock.startTime = Cesium.JulianDate.clone(start);
      viewer.clock.stopTime = Cesium.JulianDate.clone(stop);
      viewer.clock.currentTime = Cesium.JulianDate.clone(start);
      viewer.clock.clockRange = Cesium.ClockRange.LOOP_STOP;
      viewer.clock.multiplier = 1;
      viewer.clock.shouldAnimate = true;
      viewer.timeline?.zoomTo(start, stop);
      onRouteReady(true);
    };

    void animate();

    return () => {
      cancelled = true;
    };
  }, [active, activeStyle, onRouteReady, personEntityRef, personModelUri, routeLineEntityRef, routePositions, viewerRef]);
};
