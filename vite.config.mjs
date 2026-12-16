import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  // Keep browser requests on one origin during local development.
  const proxy = { "/api": `http://127.0.0.1:${env.PORT || 5000}` };
  return {
    root: "client",
    server: { host: "127.0.0.1", port: 3000, strictPort: true, proxy },
    preview: { host: "127.0.0.1", proxy },
    build: { outDir: "../dist", emptyOutDir: true },
  };
});
