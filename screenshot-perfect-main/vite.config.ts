// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// Never set ssr.external or resolve.external: the Worker has no runtime module resolution, so
// the build fails. Never add compression (compressPublicAssets, vite-plugin-compression):
// hosting already compresses at the edge.
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import fs from "node:fs";
import path from "node:path";
import type { Connect, Plugin } from "vite";
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

const LOCAL_ASSET_PATH_RE = /^\/__l5e\/assets-v1\/[^/]+\/([^/]+)$/;
const ORIGINAL_IMAGES_DIR = path.resolve("original-images");
const ASSET_META_DIR = path.resolve("src", "assets");

const MIME_TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
};

function resolveLocalAssetContentType(filename: string): string {
  const metaPath = path.resolve(ASSET_META_DIR, `${filename}.asset.json`);
  if (metaPath.startsWith(ASSET_META_DIR + path.sep) && fs.existsSync(metaPath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(metaPath, "utf8")) as { content_type?: unknown };
      if (typeof parsed.content_type === "string" && parsed.content_type.length > 0) {
        return parsed.content_type;
      }
    } catch {
      // Fall back to extension lookup below.
    }
  }
  return MIME_TYPES[path.extname(filename).toLowerCase()] ?? "application/octet-stream";
}

function createLocalAssetsMiddleware(): Connect.NextHandleFunction {
  return (req, res, next) => {
    if (req.method !== "GET" && req.method !== "HEAD") return next();
    const pathname = new URL(req.url ?? "/", "http://localhost").pathname;
    const match = LOCAL_ASSET_PATH_RE.exec(pathname);
    if (!match?.[1]) return next();

    let filename: string;
    try {
      filename = decodeURIComponent(match[1]);
    } catch {
      return next();
    }
    if (!filename || filename.includes("/") || filename.includes("\\") || filename.includes("..")) {
      return next();
    }

    const filePath = path.resolve(ORIGINAL_IMAGES_DIR, filename);
    if (!filePath.startsWith(ORIGINAL_IMAGES_DIR + path.sep)) return next();

    let stat: fs.Stats;
    try {
      stat = fs.statSync(filePath);
    } catch {
      return next();
    }
    if (!stat.isFile()) return next();

    res.statusCode = 200;
    res.setHeader("Content-Type", resolveLocalAssetContentType(filename));
    res.setHeader("Content-Length", String(stat.size));
    res.setHeader("Cache-Control", "public, max-age=3600");
    if (req.method === "HEAD") {
      res.end();
      return;
    }
    fs.createReadStream(filePath).pipe(res);
  };
}

/**
 * Serves `/__l5e/assets-v1/*` from `original-images/` during local dev/preview
 * when Lovable's asset proxy env (`LOVABLE_PREVIEW_HOST`) is not present.
 */
function localOriginalImagesPlugin(): Plugin {
  const previewHost = process.env["LOVABLE_PREVIEW_HOST"]?.trim();
  const middleware = createLocalAssetsMiddleware();
  return {
    name: "local-original-images",
    configureServer(server) {
      if (previewHost) return;
      server.middlewares.use(middleware);
    },
    configurePreviewServer(server) {
      if (previewHost) return;
      server.middlewares.use(middleware);
    },
  };
}

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
  vite: {
    plugins: [localOriginalImagesPlugin()],
  },
});
