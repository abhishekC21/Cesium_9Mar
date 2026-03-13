import { MutableRefObject, useEffect } from "react";
import * as Cesium from "cesium";
import { PERSON_WALK_SPEED_METERS_PER_SECOND } from "../constants/appConfig";
import { RouteAssignment, SavedRoute } from "../types/appTypes";
import { buildSampledPersonRoute } from "../managers/RouteAssignment";

type Params = {
  viewerRef: MutableRefObject<Cesium.Viewer | null>;
  savedRoutes: SavedRoute[];
  routeAssignments: Record<string, RouteAssignment>;
  activeStyle: string;
};

export const usePersonRouteAssignment = ({
  viewerRef,
  savedRoutes,
  routeAssignments,
  activeStyle,
}: Params) => {
  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer) {
      return;
    }

    const personEntities = viewer.entities.values.filter((entity) => entity.name?.startsWith("P"));
    if (personEntities.length === 0) {
      return;
    }

    const routeByName = new Map(savedRoutes.map((route) => [route.name, route]));
    let cancelled = false;

    const applyAssignments = async () => {
      const animationStart = Cesium.JulianDate.now();
      let latestStop = Cesium.JulianDate.clone(animationStart, new Cesium.JulianDate());

      for (const entity of personEntities) {
        const entityName = entity.name ?? "";
        const assignment = routeAssignments[entityName];
        if (!assignment) {
          continue;
        }

        const route = routeByName.get(assignment.routeName);
        if (!route || route.positions.length < 2) {
          continue;
        }

        // Convert drawn route into terrain-aware sampled motion for smooth walking animation.
        const { sampledPosition, stop } = await buildSampledPersonRoute(
          viewer,
          route.positions,
          animationStart,
          PERSON_WALK_SPEED_METERS_PER_SECOND,
        );

        if (cancelled) {
          return;
        }

        entity.position = sampledPosition;
        entity.orientation = new Cesium.VelocityOrientationProperty(sampledPosition);
        entity.availability = new Cesium.TimeIntervalCollection([
          new Cesium.TimeInterval({ start: animationStart, stop }),
        ]);

        if (Cesium.JulianDate.lessThan(latestStop, stop)) {
          latestStop = stop;
        }
      }

      if (Cesium.JulianDate.equals(animationStart, latestStop)) {
        return;
      }

      viewer.clock.startTime = Cesium.JulianDate.clone(animationStart);
      viewer.clock.stopTime = Cesium.JulianDate.clone(latestStop);
      viewer.clock.currentTime = Cesium.JulianDate.clone(animationStart);
      viewer.clock.clockRange = Cesium.ClockRange.LOOP_STOP;
      viewer.clock.multiplier = 1;
      viewer.clock.shouldAnimate = true;
      viewer.timeline?.zoomTo(animationStart, latestStop);
    };

    void applyAssignments();

    return () => {
      cancelled = true;
    };
  }, [activeStyle, routeAssignments, savedRoutes, viewerRef]);
};
