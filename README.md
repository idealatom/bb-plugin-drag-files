# Drag Files

A [bb](https://getbb.app) plugin for macOS. Drag a file or folder link from a chat straight into Telegram, Finder or any other app,
without opening Finder first.

## Install

```sh
bb plugin install https://github.com/idealatom/bb-plugin-drag-files
```

Then press on any file or folder link in a chat and drag it out of the window. There is nothing to configure.

## Limits

- macOS only.
- bb must be open on the Mac that runs the bb server, at `127.0.0.1` or `localhost`. Remote clients keep bb's usual link drag.
- One file or folder per drag.

## How it works

1. `app.tsx` catches `dragstart` on links to local paths, makes the drag carry the file path as text, and calls the plugin's
   `attachFile` RPC method.
2. `server.ts` checks that the file exists and runs a short `osascript` that waits for that text on the macOS drag
   pasteboard and replaces it with the file. This takes about 60 ms.

bb's window owns the drag all the way, but the app under the drop receives a real file.

Simpler routes do not work:

- bb Desktop gives plugins no access to Electron's `startDrag`.
- The browser's `DownloadURL` drag offers only a file promise, which Telegram for macOS does not accept.
- A drag started by a separate process freezes, because macOS keeps sending the mouse to bb's window, where the press began.

## Development

```sh
npm install
npm test
npm run typecheck
bb plugin install .
bb plugin dev
```

## License

[MIT](LICENSE)
