import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import { promisify } from "node:util";
import { defineRpcContract, experimental_PluginRpcRefusal, type BbPluginApi } from "@get-bb/plugin-sdk";
import { z } from "zod";

export const rpcContract = defineRpcContract({
  attachFile: {
    input: z.object({ path: z.string().startsWith("/") }).strict(),
    output: z.null(),
  },
});

/**
 * bb's window has just started dragging `path` as plain text. Waits for that text to reach the
 * system-wide drag pasteboard, then replaces it with the file, so the drop target gets a real file.
 */
const ATTACH_FILE = `
ObjC.import("AppKit");

function run([path]) {
  const pasteboard = $.NSPasteboard.pasteboardWithName($.NSPasteboardNameDrag);
  const deadline = Date.now() + 2000;
  while (ObjC.unwrap(pasteboard.stringForType($.NSPasteboardTypeString)) !== path) {
    if (Date.now() > deadline) throw new Error("the drag never reached the pasteboard");
    delay(0.005);
  }
  pasteboard.clearContents;
  pasteboard.writeObjects($([$.NSURL.fileURLWithPath(path)]));
  // AppKit sends the write from the run loop; without this pass it is often lost on exit.
  $.NSRunLoop.currentRunLoop.runModeBeforeDate($.NSDefaultRunLoopMode, $.NSDate.distantPast);
}
`;

export default function plugin(bb: BbPluginApi) {
  bb.rpc.register(rpcContract, {
    async attachFile({ path }) {
      if (!existsSync(path)) {
        throw new experimental_PluginRpcRefusal({ code: "not_found", message: `File not found: ${path}` });
      }
      try {
        await promisify(execFile)("/usr/bin/osascript", ["-l", "JavaScript", "-e", ATTACH_FILE, path]);
      } catch (error) {
        bb.log.error(`attachFile failed: ${(error as { stderr?: string }).stderr || error}`);
        throw new Error(`Could not attach the file to the drag: ${path}`);
      }
      return null;
    },
  });
}
