import { useEffect } from "react";
import { toast } from "sonner";
import { definePluginApp, useRpc } from "@get-bb/plugin-sdk/app";
import type { rpcContract } from "./server";

/** Absolute paths that bb links as they are. No bb route starts like this. */
const BARE_PATH = /^\/(Users|Volumes|Applications|Library|opt|private|tmp|var)\//;

/** bb links files as `file:///path/name.ext`, and folders and names without an extension as the bare path. */
function localLinkPath(target: EventTarget | null): string | null {
  const href = (target instanceof Element && target.closest("a")?.getAttribute("href")) || "";
  if (!href.startsWith("file:///") && !BARE_PATH.test(href)) return null;
  return decodeURIComponent(new URL(href, "file:///").pathname);
}

/** Drags the path as text; the server swaps that text for the file while the drag is in flight. */
function FileLinkDrag() {
  const rpc = useRpc<typeof rpcContract>();
  useEffect(() => {
    const onDragStart = (event: DragEvent) => {
      const path = localLinkPath(event.target);
      if (path === null || event.dataTransfer === null) return;
      event.stopPropagation();
      event.dataTransfer.clearData();
      event.dataTransfer.setData("text/plain", path);
      event.dataTransfer.effectAllowed = "copy";
      rpc.call("attachFile", { path }).catch((error: unknown) => {
        toast.error(error instanceof Error ? error.message : String(error));
      });
    };
    window.addEventListener("dragstart", onDragStart, true);
    return () => window.removeEventListener("dragstart", onDragStart, true);
  }, [rpc]);
  return null;
}

export default definePluginApp((app) => {
  // The drag pasteboard belongs to the Mac that runs the bb server, so remote clients keep bb's behavior.
  if (!["127.0.0.1", "localhost"].includes(window.location.hostname)) return;
  app.slots.experimental_appOverlay({ id: "file-link-drag", component: FileLinkDrag });
});
