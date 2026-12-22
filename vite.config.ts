import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig, loadEnv } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig(({ command, mode }) => {
  // Make server-only AI_* settings from .env available to server functions in development.
  Object.assign(process.env, loadEnv(mode, process.cwd(), "AI_"));

  return {
    server: { port: 8080 },
    resolve: { dedupe: ["react", "react-dom"] },
    plugins: [
      tsconfigPaths(),
      tailwindcss(),
      // src/server.ts wraps the default server entry with SSR error handling.
      tanstackStart({ server: { entry: "server" } }),
      // Builds a Node server by default. Set NITRO_PRESET to target another host.
      command === "build" && nitro(),
      react(),
    ],
  };
});
