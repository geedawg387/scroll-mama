/// <reference types="vitest/config" />
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { IncomingMessage, ServerResponse } from "node:http";
import react from "@vitejs/plugin-react";
import { defineConfig, type Connect, type Plugin } from "vite";

const webDir = path.dirname(fileURLToPath(import.meta.url));
const docsDir = path.resolve(webDir, "../docs");

const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json",
  ".yaml": "text/yaml; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
};

function resolveDocsFile(urlPath: string): string | null {
  const relative = decodeURIComponent(urlPath.replace(/^\/docs\/?/, "") || "index.html");
  const safe = path.normalize(relative).replace(/^(\.\.(\/|\\|$))+/, "");
  let filePath = path.join(docsDir, safe);
  if (!filePath.startsWith(docsDir)) {
    return null;
  }
  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, "index.html");
  }
  return fs.existsSync(filePath) ? filePath : null;
}

function docsMiddleware(
  req: IncomingMessage,
  res: ServerResponse,
  next: Connect.NextFunction
): void {
  const url = req.url?.split("?")[0] ?? "";
  if (!url.startsWith("/docs")) {
    next();
    return;
  }
  const filePath = resolveDocsFile(url);
  if (!filePath) {
    res.statusCode = 404;
    res.end("Not found");
    return;
  }
  const ext = path.extname(filePath);
  res.setHeader("Content-Type", MIME[ext] ?? "application/octet-stream");
  fs.createReadStream(filePath).pipe(res);
}

function scrollMamaDocsPlugin(): Plugin {
  const mountDocs = (server: { middlewares: Connect.Server }) => {
    server.middlewares.use(docsMiddleware);
  };

  return {
    name: "scroll-mama-docs",
    configureServer: mountDocs,
    configurePreviewServer: mountDocs,
    closeBundle() {
      const distDocs = path.join(webDir, "dist", "docs");
      fs.cpSync(docsDir, distDocs, { recursive: true });
    },
  };
}

export default defineConfig({
  plugins: [react(), scrollMamaDocsPlugin()],
  test: {
    environment: "jsdom",
  },
  server: {
    port: 5173,
    strictPort: true,
    fs: {
      allow: [".."],
    },
    proxy: {
      "/api": {
        target: "http://localhost:8080",
        changeOrigin: true,
      },
    },
  },
});
