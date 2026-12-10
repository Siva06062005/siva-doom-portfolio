import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import contactHandler from "./api/contact.js";
import veronicaHandler from "./api/veronica.js";

// Vite plugin to simulate serverless endpoints during local development
function apiDevPlugin() {
  return {
    name: "api-dev-server",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = req.url ? req.url.split("?")[0] : "";

        // Handle both /api/contact and /api/veronica POST endpoints
        if ((url === "/api/contact" || url === "/api/veronica") && req.method === "POST") {
          // Dynamically sync env vars so .env.local edits take effect immediately
          const currentEnv = loadEnv(server.config.mode || "development", process.cwd(), "");
          Object.assign(process.env, currentEnv);

          let body = "";
          req.on("data", (chunk) => {
            body += chunk;
          });
          req.on("end", async () => {
            try {
              req.body = body ? JSON.parse(body) : {};
            } catch {
              req.body = {};
            }
            const handler = url === "/api/veronica" ? veronicaHandler : contactHandler;
            await handler(req, res);
          });
          return;
        }
        next();
      });
    }
  };
}

export default defineConfig(({ mode }) => {
  // Load environment variables so process.env has RESEND_API_KEY, etc. in dev
  const env = loadEnv(mode, process.cwd(), "");
  Object.assign(process.env, env);

  return {
    plugins: [react(), apiDevPlugin()],
    server: {
      port: 5173,
      host: true,
      proxy: {
        "/api/ollama": {
          target: "http://localhost:11434",
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api\/ollama/, ""),
        },
      },
    },
    build: {
      sourcemap: false,
      rollupOptions: {
        output: {
          manualChunks: {
            "react-vendor": ["react", "react-dom", "react-router-dom"],
            "motion-vendor": ["framer-motion"],
            "icons-vendor": ["lucide-react"],
          },
        },
      },
    }
  };
});