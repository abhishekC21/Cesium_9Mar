import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { viteStaticCopy } from "vite-plugin-static-copy";
export default defineConfig({
    plugins: [
        react(),
        viteStaticCopy({
            targets: [
                {
                    src: "node_modules/cesium/Build/Cesium/*",
                    dest: "cesium",
                },
            ],
        }),
    ],
    base: "/cesium/",
    define: {
        CESIUM_BASE_URL: JSON.stringify("cesium"),
    },
    resolve: {
        alias: {
            "@zip.js/zip.js/lib/zip-no-worker.js": "@zip.js/zip.js/lib/zip.js",
        },
    },
    optimizeDeps: {
        include: ["mersenne-twister"],
    },
});
