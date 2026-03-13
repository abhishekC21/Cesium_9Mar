import { MutableRefObject, useMemo } from "react";
import * as Cesium from "cesium";
import { InspectionInfo } from "../types/appTypes";
import { focusInspectionDirection } from "../utils/cameraHelpers";
import { clearInspectionHighlight } from "../utils/inspectionHelpers";

export const useInspectionControls = (
  viewerRef: MutableRefObject<Cesium.Viewer | null>,
  selectedFeatureRef: MutableRefObject<Cesium.Cesium3DTileFeature | null>,
  selectedFeatureColorRef: MutableRefObject<Cesium.Color | null>,
  terrainHighlightRef: MutableRefObject<Cesium.Entity | null>,
  inspectionInfo: InspectionInfo | null,
) => {
  const clearInspectionHighlightInViewer = (viewer: Cesium.Viewer) => {
    clearInspectionHighlight(viewer, selectedFeatureRef, selectedFeatureColorRef, terrainHighlightRef);
  };

  const inspectionDirectionButtons = useMemo(
    () => [
      { key: "N", heading: 0 },
      { key: "NE", heading: 45 },
      { key: "E", heading: 90 },
      { key: "SE", heading: 135 },
      { key: "S", heading: 180 },
      { key: "SW", heading: 225 },
      { key: "W", heading: 270 },
      { key: "NW", heading: 315 },
    ],
    [],
  );

  const onFocusInspectionDirection = (headingDeg: number) => {
    const viewer = viewerRef.current;
    if (!viewer || !inspectionInfo) {
      return;
    }
    focusInspectionDirection(viewer, inspectionInfo, headingDeg);
  };

  return { clearInspectionHighlightInViewer, inspectionDirectionButtons, onFocusInspectionDirection };
};
