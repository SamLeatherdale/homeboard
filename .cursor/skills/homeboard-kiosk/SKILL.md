---
name: homeboard-kiosk
description: Attach Chrome DevTools to the running Homeboard kiosk. Use when debugging Homeboard, the sunset widget, a stuck loader, console or network errors, or any DevTools access to the kiosk. Follow the global chrome-devtools-cli skill for commands. Do not start a second browser.
---

# Homeboard kiosk

Use the global `chrome-devtools-cli` skill for commands, snapshots, and the CLI workflow. Do not copy those instructions here. For accessibility, cookies, largest contentful paint, DevTools inspection, memory, or connection trouble, use the matching global skill by name: `a11y-debugging`, `cookie-debugging`, `debug-optimize-lcp`, `inspect-in-devtools`, `memory-leak-debugging`, `troubleshooting`.

This skill only says how that CLI attaches to the kiosk.

- The kiosk is already running. Do not launch Chrome.
- It listens on `http://127.0.0.1:9222`. `~/.config/cd4a/config.json` sets `browserUrl` to that port, so a normal `chrome-devtools` command attaches and leaves the kiosk open.
- Do not use `--autoConnect`. That only sees the default Chrome profile.
- If a daemon is attached to another browser, run `chrome-devtools stop` and then the command again.
