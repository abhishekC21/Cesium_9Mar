import { MutableRefObject, useEffect } from "react";
import * as Cesium from "cesium";
import {
  INDIA_DRONE_VIEW,
  ionToken,
  tileMeshIonAssetId,
  vegetationIonAssetId,
} from "../constants/appConfig";
import { LINKS } from "../constants/constant";
import { focusEntity, setDriverCameraView, setDroneCameraView, setPilotCameraView } from "../utils/cameraHelpers";
import { applyGameEnvironmentDefaults, isPersonStyle, setPersonEnvironmentTuning } from "../managers/MapStyleManager";

type Params = {
  viewerRef: MutableRefObject<Cesium.Viewer | null>;
  worldTerrainRef: MutableRefObject<Cesium.TerrainProvider | null>;
  photorealisticTilesetRef: MutableRefObject<Cesium.Cesium3DTileset | null>;
  meshTilesetRef: MutableRefObject<Cesium.Cesium3DTileset | null>;
  obstructionBuildingsRef: MutableRefObject<Cesium.Cesium3DTileset | null>;
  vegetationTilesetRef: MutableRefObject<Cesium.Cesium3DTileset | null>;
  activeStyle: string;
  activeModelTextRef: MutableRefObject<string>;
  selectedDroneNameRef: MutableRefObject<string>;
  selectedAircraftNameRef: MutableRefObject<string>;
  selectedGroundVehicleNameRef: MutableRefObject<string>;
  selectedPersonNameRef: MutableRefObject<string>;
  isDriverViewEnabledRef: MutableRefObject<boolean>;
  isPilotViewEnabledRef: MutableRefObject<boolean>;
  isDroneViewEnabledRef: MutableRefObject<boolean>;
  setLoading: (value: boolean) => void;
  setTileMeshError: (value: string | null) => void;
  onStyleApplied?: () => void;
};

export const useMapStyleEffect = ({
  viewerRef,
  worldTerrainRef,
  photorealisticTilesetRef,
  meshTilesetRef,
  obstructionBuildingsRef,
  vegetationTilesetRef,
  activeStyle,
  activeModelTextRef,
  selectedDroneNameRef,
  selectedAircraftNameRef,
  selectedGroundVehicleNameRef,
  selectedPersonNameRef,
  isDriverViewEnabledRef,
  isPilotViewEnabledRef,
  isDroneViewEnabledRef,
  setLoading,
  setTileMeshError,
  onStyleApplied,
}: Params) => {
  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer) {
      return;
    }

    let cancelled = false;
    const isViewerAlive = () => {
      if (cancelled || viewerRef.current !== viewer) {
        return false;
      }
      try {
        return !viewer.isDestroyed();
      } catch {
        return false;
      }
    };

    const applyMapStyle = async () => {
      setLoading(true);
      try {
        applyGameEnvironmentDefaults(viewer);
        const getTerrainLoadErrorMessage = (error: unknown) => {
          const statusCode = typeof error === "object" && error !== null && "statusCode" in error
            ? String((error as { statusCode?: number }).statusCode)
            : "";

          if (statusCode === "401" || statusCode === "403") {
            return "Cesium world terrain access denied. Check VITE_CESIUM_ION_TOKEN; using flat terrain instead.";
          }

          return "Cesium world terrain is unavailable. Using flat terrain instead.";
        };
        const ensureWorldTerrain = async () => {
          if (worldTerrainRef.current) {
            return true;
          }

          try {
            worldTerrainRef.current = await Cesium.createWorldTerrainAsync();
            if (!isViewerAlive()) return false;
            return true;
          } catch (error) {
            console.error("Error loading Cesium world terrain.", error);
            worldTerrainRef.current = null;
            viewer.terrainProvider = new Cesium.EllipsoidTerrainProvider();
            setTileMeshError(getTerrainLoadErrorMessage(error));
            return false;
          }
        };
        let imageryProvider: Cesium.ImageryProvider;
        const usePhotorealistic = activeStyle === "photorealistic";
        const useTileMesh = activeStyle === "tilemesh";
        const useObstruction = activeStyle === "obstruction3d";
        const useMountainRoads = activeStyle === "mountainRoads"
          || (activeStyle === "satellite" && activeModelTextRef.current === "Ground Vehicle");
        const usePersonEnvironment = isPersonStyle(activeStyle);
        if (!useTileMesh) {
          setTileMeshError(null);
        }
        if (!useObstruction && !useMountainRoads && obstructionBuildingsRef.current) {
          obstructionBuildingsRef.current.show = false;
        }
        if (!usePersonEnvironment && !useMountainRoads && vegetationTilesetRef.current) {
          vegetationTilesetRef.current.show = false;
        }

        switch (activeStyle) {
          case "darker": imageryProvider = new Cesium.UrlTemplateImageryProvider({ url: LINKS.cartoDark, subdomains: ["a", "b", "c", "d"], credit: "CARTO" }); break;
          case "winter": imageryProvider = new Cesium.UrlTemplateImageryProvider({ url: LINKS.cartoWinter, subdomains: ["a", "b", "c", "d"], credit: "CARTO" }); break;
          case "light": imageryProvider = new Cesium.UrlTemplateImageryProvider({ url: LINKS.cartoLight, subdomains: ["a", "b", "c", "d"], credit: "CARTO" }); break;
          case "street": imageryProvider = new Cesium.UrlTemplateImageryProvider({ url: LINKS.cartoStreet, subdomains: ["a", "b", "c", "d"], credit: "CARTO" }); break;
          case "personTerrain": imageryProvider = await Cesium.ArcGisMapServerImageryProvider.fromUrl(LINKS.arcgisWorldTopo); break;
          case "personExplorer": imageryProvider = await Cesium.ArcGisMapServerImageryProvider.fromUrl(LINKS.arcgisWorldStreet); break;
          case "satellite":
          case "terrain3d":
          case "obstruction3d":
          case "mountainRoads": imageryProvider = await Cesium.ArcGisMapServerImageryProvider.fromUrl(LINKS.arcgisWorldImagery); break;
          case "photorealistic":
          case "tilemesh":
          case "base":
          default: imageryProvider = new Cesium.OpenStreetMapImageryProvider({ url: LINKS.openStreetMap });
        }

        if (!isViewerAlive()) return;
        viewer.imageryLayers.removeAll();
        viewer.imageryLayers.addImageryProvider(imageryProvider);

        if (usePhotorealistic) {
          let loaded = false;
          if (!photorealisticTilesetRef.current) {
            try {
              photorealisticTilesetRef.current = await Cesium.createGooglePhotorealistic3DTileset({ onlyUsingWithGoogleGeocoder: true });
              if (!isViewerAlive()) return;
              viewer.scene.primitives.add(photorealisticTilesetRef.current);
              photorealisticTilesetRef.current.show = true;
              loaded = true;
            } catch (error) {
              console.error("Error loading Photorealistic 3D Tiles tileset.", error);
              console.warn("Photorealistic style needs a valid Cesium ion token. Falling back to satellite map.");
            }
          } else if (!viewer.scene.primitives.contains(photorealisticTilesetRef.current)) {
            viewer.scene.primitives.add(photorealisticTilesetRef.current);
            photorealisticTilesetRef.current.show = true;
            loaded = true;
          } else {
            photorealisticTilesetRef.current.show = true;
            loaded = true;
          }

          if (loaded) {
            viewer.scene.globe.show = false;
          } else {
            viewer.scene.globe.show = true;
            viewer.imageryLayers.removeAll();
            const fallback = await Cesium.ArcGisMapServerImageryProvider.fromUrl(LINKS.arcgisWorldImagery);
            if (!isViewerAlive()) return;
            viewer.imageryLayers.addImageryProvider(fallback);
          }
          viewer.terrainProvider = new Cesium.EllipsoidTerrainProvider();
        } else if (useTileMesh) {
          let loaded = false;
          let loadError: string | null = null;
          if (!meshTilesetRef.current) {
            if (!ionToken) {
              loadError = "3D Tile mesh requires a valid Cesium ion token.";
            } else {
              try {
                if (!Number.isFinite(tileMeshIonAssetId) || tileMeshIonAssetId <= 0) throw new Error("Invalid VITE_TILE_MESH_ASSET_ID");
                meshTilesetRef.current = await Cesium.Cesium3DTileset.fromIonAssetId(tileMeshIonAssetId);
                if (!isViewerAlive()) return;
                viewer.scene.primitives.add(meshTilesetRef.current);
                meshTilesetRef.current.show = true;
                loaded = true;
              } catch (error) {
                console.error("Error loading 3D Tile mesh.", error);
                const statusCode = typeof error === "object" && error !== null && "statusCode" in error ? String((error as { statusCode?: number }).statusCode) : "";
                loadError = statusCode === "404"
                  ? "3D Tile mesh asset not found. Set a valid VITE_TILE_MESH_ASSET_ID in .env."
                  : statusCode === "401" || statusCode === "403"
                    ? "3D Tile mesh access denied. Check VITE_CESIUM_ION_TOKEN permissions for this asset."
                    : "3D Tile mesh is unavailable for current token/asset (check ion token and asset id).";
              }
            }
          } else if (!viewer.scene.primitives.contains(meshTilesetRef.current)) {
            viewer.scene.primitives.add(meshTilesetRef.current);
            meshTilesetRef.current.show = true;
            loaded = true;
          } else {
            meshTilesetRef.current.show = true;
            loaded = true;
          }

          viewer.scene.globe.show = !loaded;
          viewer.terrainProvider = new Cesium.EllipsoidTerrainProvider();
          if (loaded && meshTilesetRef.current) {
            setTileMeshError(null);
            await viewer.flyTo(meshTilesetRef.current, { duration: 1.2 });
          } else {
            setTileMeshError(loadError ?? "Unable to load 3D Tile mesh. Showing base map.");
            viewer.scene.globe.show = true;
            viewer.camera.setView({ destination: Cesium.Cartesian3.fromDegrees(INDIA_DRONE_VIEW.lon, INDIA_DRONE_VIEW.lat, INDIA_DRONE_VIEW.cameraHeight) });
          }
        } else if (useObstruction || usePersonEnvironment || useMountainRoads) {
          viewer.scene.globe.show = true;
          const hasWorldTerrain = await ensureWorldTerrain();
          if (!isViewerAlive()) return;
          viewer.terrainProvider = hasWorldTerrain && worldTerrainRef.current
            ? worldTerrainRef.current
            : new Cesium.EllipsoidTerrainProvider();
          setPersonEnvironmentTuning(viewer, usePersonEnvironment || useMountainRoads);
          try {
            if (useObstruction || useMountainRoads) {
              if (!obstructionBuildingsRef.current) {
                obstructionBuildingsRef.current = await Cesium.createOsmBuildingsAsync();
                if (!isViewerAlive()) return;
                viewer.scene.primitives.add(obstructionBuildingsRef.current);
              } else if (!viewer.scene.primitives.contains(obstructionBuildingsRef.current)) {
                viewer.scene.primitives.add(obstructionBuildingsRef.current);
              }
              obstructionBuildingsRef.current.show = true;
            }
            if (hasWorldTerrain) {
              setTileMeshError(null);
            }
          } catch (error) {
            console.error("Error loading obstruction buildings.", error);
            setTileMeshError("Obstruction map buildings are unavailable with current token/network.");
          }

          if ((usePersonEnvironment || useMountainRoads) && vegetationIonAssetId > 0 && ionToken) {
            try {
              if (!vegetationTilesetRef.current) {
                vegetationTilesetRef.current = await Cesium.Cesium3DTileset.fromIonAssetId(vegetationIonAssetId);
                if (!isViewerAlive()) return;
                viewer.scene.primitives.add(vegetationTilesetRef.current);
              } else if (!viewer.scene.primitives.contains(vegetationTilesetRef.current)) {
                viewer.scene.primitives.add(vegetationTilesetRef.current);
              }
              vegetationTilesetRef.current.show = true;
            } catch {
              // Vegetation layer is optional and depends on ion assets.
            }
          }
        } else {
          viewer.scene.globe.show = true;
          setPersonEnvironmentTuning(viewer, false);
          if (photorealisticTilesetRef.current) photorealisticTilesetRef.current.show = false;
          if (meshTilesetRef.current) meshTilesetRef.current.show = false;
          if (obstructionBuildingsRef.current) obstructionBuildingsRef.current.show = false;
          if (vegetationTilesetRef.current) vegetationTilesetRef.current.show = false;
        }

        if ((activeStyle === "terrain3d" || usePersonEnvironment) && !usePhotorealistic && !useTileMesh && !useObstruction && !useMountainRoads) {
          const hasWorldTerrain = await ensureWorldTerrain();
          if (!isViewerAlive()) return;
          viewer.terrainProvider = hasWorldTerrain && worldTerrainRef.current
            ? worldTerrainRef.current
            : new Cesium.EllipsoidTerrainProvider();
        } else if (!usePhotorealistic && !useTileMesh && !useObstruction && !useMountainRoads) {
          viewer.terrainProvider = new Cesium.EllipsoidTerrainProvider();
        }

        if (!useTileMesh && !useObstruction) {
          if (activeModelTextRef.current === "Drone") {
            const target = viewer.entities.values.find((entity) => entity.name === selectedDroneNameRef.current);
            if (target && isDroneViewEnabledRef.current) setDroneCameraView(viewer, target, Cesium.JulianDate.now());
            else focusEntity(viewer, selectedDroneNameRef.current);
          } else if (activeModelTextRef.current === "Aircraft") {
            const target = viewer.entities.values.find((entity) => entity.name === selectedAircraftNameRef.current);
            if (target && isPilotViewEnabledRef.current) setPilotCameraView(viewer, target, Cesium.JulianDate.now());
            else focusEntity(viewer, selectedAircraftNameRef.current, new Cesium.HeadingPitchRange(Cesium.Math.toRadians(0), Cesium.Math.toRadians(-20), 500));
          } else if (activeModelTextRef.current === "Ground Vehicle") {
            const target = viewer.entities.values.find((entity) => entity.name === selectedGroundVehicleNameRef.current);
            if (target && isDriverViewEnabledRef.current) setDriverCameraView(viewer, target, Cesium.JulianDate.now());
            else focusEntity(viewer, selectedGroundVehicleNameRef.current, new Cesium.HeadingPitchRange(Cesium.Math.toRadians(0), Cesium.Math.toRadians(-20), 220));
          } else if (activeModelTextRef.current === "Person 3D Model") {
            focusEntity(viewer, selectedPersonNameRef.current, new Cesium.HeadingPitchRange(0, Cesium.Math.toRadians(-20), 80));
          } else {
            viewer.camera.lookAtTransform(Cesium.Matrix4.IDENTITY);
            viewer.camera.setView({ destination: Cesium.Cartesian3.fromDegrees(INDIA_DRONE_VIEW.lon, INDIA_DRONE_VIEW.lat, INDIA_DRONE_VIEW.cameraHeight) });
          }
        }
      } catch (error) {
        if (!cancelled) console.error("Failed to apply map style", error);
      } finally {
        if (isViewerAlive()) {
          onStyleApplied?.();
        }
        if (isViewerAlive()) setLoading(false);
      }
    };

    void applyMapStyle();
    return () => {
      cancelled = true;
    };
  }, [activeStyle]);
};
