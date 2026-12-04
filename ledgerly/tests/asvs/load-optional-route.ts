import { existsSync } from "node:fs";
import { pathToFileURL } from "node:url";

type RouteHandler = (
  request: Request,
  context: { params: Promise<{ id: string }> },
) => Promise<Response>;

/**
 * Load a route module that exists only on feature/collections-command-center.
 * A static import does not resolve on demo/201-security-staging, where the file
 * is absent, so this loader imports the absolute file URL only when it is there.
 */
export async function loadOptionalPost(absolutePath: string): Promise<RouteHandler | null> {
  if (!existsSync(absolutePath)) return null;
  const loaded = (await import(/* @vite-ignore */ pathToFileURL(absolutePath).href)) as {
    POST?: RouteHandler;
  };
  return loaded.POST ?? null;
}
