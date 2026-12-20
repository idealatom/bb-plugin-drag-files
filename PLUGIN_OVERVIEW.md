Agents hand you files as links in their replies. To send one to somebody, you would normally reveal it in Finder and drag it from there. With Drag Files you drag the link itself.

## What it does

- Press on a file or folder link in a chat, drag it out of the bb window, and drop it into Telegram, Finder or another app that accepts files.
- The other app receives the real file, not its path or a URL.
- Links to web pages and to bb's own pages drag as before.
- If the file no longer exists, bb shows a message with its path.

There is nothing to configure and nothing new on screen.

## Requirements

- macOS.
- bb open on the Mac that runs the bb server, in bb Desktop or a browser at `127.0.0.1` or `localhost`. On remote clients the plugin does nothing.

## How it works

bb's window drags the path as text, and the plugin replaces that text with the file on the macOS drag pasteboard, using the system's own `osascript`. It needs no Accessibility permission, account or network access, and it runs nothing between drags.
