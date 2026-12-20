// @vitest-environment jsdom
import { loadPluginApp, renderSlot } from "@get-bb/plugin-sdk/testing/app";
import { expect, it } from "vitest";

it("attaches the file or folder behind a chat link and leaves other links alone", async () => {
  const app = await loadPluginApp(() => import("./app"));
  const slot = renderSlot(app.appOverlays[0]!, {}, { rpc: { attachFile: () => null } });

  /** Drags a link and returns what the drag carries, starting from the browser's own link data. */
  const drag = (href: string) => {
    const link = document.createElement("a");
    link.href = href;
    link.innerHTML = "<span>link</span>";
    document.body.append(link);
    const data = new Map([["text/uri-list", href]]);
    const dataTransfer = {
      clearData: () => data.clear(),
      setData: (type: string, value: string) => data.set(type, value),
    };
    link.firstElementChild!.dispatchEvent(
      Object.assign(new Event("dragstart", { bubbles: true, cancelable: true }), { dataTransfer }),
    );
    return Object.fromEntries(data);
  };

  for (const href of ["https://example.com/report.md", "/projects/p1/threads/t1"]) {
    expect(drag(href)).toEqual({ "text/uri-list": href });
  }
  const links = {
    "file:///Users/me/%D0%BE%D1%82%D1%87%D1%91%D1%82%20%231.pdf#L12": "/Users/me/отчёт #1.pdf",
    "/Users/me/%D0%BF%D0%B0%D0%BF%D0%BA%D0%B0%202/": "/Users/me/папка 2/",
    "/tmp/LICENSE": "/tmp/LICENSE",
  };
  for (const [href, path] of Object.entries(links)) expect(drag(href)).toEqual({ "text/plain": path });
  expect(slot.inspection.rpcCalls).toMatchObject(
    Object.values(links).map((path) => ({ method: "attachFile", input: { path } })),
  );
  slot.lifecycle.unmount();
});
