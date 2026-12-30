import { defineConfig, loadEnv } from "vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), ["SUPABASE_URL", "PORT", "SERVER_PORT", "VITE_API_URL"]);
  // Keep existing user sessions scoped to this project and expose only the public API URL.
  const project = env.SUPABASE_URL ? new URL(env.SUPABASE_URL).hostname.split(".")[0] : "nexus";
  const proxy = { "/api": `http://127.0.0.1:${env.PORT || env.SERVER_PORT || 3000}` };
  return {
    envPrefix: [],
    define: {
      "import.meta.env.AUTH_STORAGE_KEY": JSON.stringify(`sb-${project}-auth-token`),
      "import.meta.env.VITE_API_URL": JSON.stringify(env.VITE_API_URL || ""),
    },
    server: { port: 5173, strictPort: true, proxy },
    preview: { proxy },
    publicDir: "./client/public",
    build: {
      outDir: "./client/dist",
      chunkSizeWarningLimit: 1000,
    },
    plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
  };
});
