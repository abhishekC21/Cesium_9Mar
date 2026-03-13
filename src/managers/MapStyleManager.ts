import * as Cesium from "cesium";

export const applyGameEnvironmentDefaults = (viewer: Cesium.Viewer) => {
  viewer.shadows = true;
  viewer.scene.globe.enableLighting = true;
  viewer.scene.skyAtmosphere.show = true;
  viewer.scene.fog.enabled = true;
};

export const setPersonEnvironmentTuning = (viewer: Cesium.Viewer, enabled: boolean) => {
  viewer.scene.verticalExaggeration = enabled ? 1.18 : 1;
  viewer.scene.globe.enableLighting = true;
  viewer.shadows = true;
};

export const isPersonStyle = (styleId: string) => styleId === "personTerrain" || styleId === "personExplorer";
