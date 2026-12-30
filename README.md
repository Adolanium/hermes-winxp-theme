# Hermes XP

A Luna desktop for Hermes Agent. Pick an agent in the Explorer tree, start a conversation from the Messenger window, or click the taskbar button to clear the desktop and bring it all back.

![Messenger and a populated chat tree with sample conversations](media/xp-chats.png)

## Install

Use the redesigned Hermes Desktop shell, version 1.1.2 or later. From this checkout on macOS or Linux, run

```sh
dest="${HERMES_HOME:-$HOME/.hermes}/desktop-plugins/hermes-xp"
mkdir -p "$dest"
cp desktop/plugin.js XP.css-LICENSE.txt "$dest/"
```

Alternatively, unzip the release and put the enclosed **hermes-xp** folder in your Hermes home's **desktop-plugins** directory. The installed path ends in **hermes-xp/plugin.js**.

Run **Reload desktop plugins** in the command palette. Choose **Settings → Appearance → Hermes XP**. Both Light and Dark use the light XP palette. For the original look choose Luna Blue in Start.

## Explore

![Hermes XP with Start open](media/xp-start.png)

- A blue speech bubble marks each conversation. Dotted guides connect the chats to their agent.

- **Start** opens your Hermes shortcuts. Use the arrow keys to move and Escape to dismiss.
- **Hermes Agent** on the taskbar hides or restores the workspace. Your tabs and drafts stay in Hermes.
- **Display Properties** opens from Start or the monitor beside it. Preview Meadow, Azure or Classic teal under Desktop. Pick Luna Blue, Olive Green or Silver under Appearance. Apply saves locally, OK saves and closes, and Cancel discards unapplied changes.
- **Clock** opens a calendar. Use the arrows to browse months.

![Display Properties](media/xp-preview.png)
![Olive Green](media/xp-olive.png)
![Silver](media/xp-silver.png)
![Calendar](media/xp-clock.png)

## Control Panel

Choose **Settings** to open Classic View. Point to an applet or focus it with the keyboard to see its description under Details. **Switch to Category View** groups the same controls by purpose. Hermes XP remembers the view on this computer.

![Classic View](media/xp-settings.png)
![Category View](media/xp-categories.png)

Inside a settings page, **On this page** jumps to the relevant group. **All settings** returns to Control Panel. The green Back button uses Hermes navigation. The red Close button returns to chats.

![Notification properties](media/xp-notifications.png)
![Agent Properties](media/xp-properties.png)

## How it works

The standalone plugin registers a Desktop theme and adds the taskbar, Start menu, calendar and Display Properties to the renderer. Navigation shortcuts delegate to Hermes controls. It stores three local preferences and bundles the wallpaper, icons and CSS. It makes no external requests. It uses direct DOM access, so future shell markup changes can require updates.

Switch to another theme to remove the XP controls. To uninstall, also remove the installed hermes-xp folder and reload desktop plugins.

## Development

Edit src and run **npm ci** followed by **npm run build**. The build extracts the Luna title bar, button states and close icon from [XP.css 0.2.6](https://botoxparty.github.io/XP.css/) under its [MIT license](XP.css-LICENSE.txt). The desktop illustrations are original SVGs. Meadow is an original generated wallpaper.

Run **npx playwright install chromium** and **npm test**. Set HERMES_WEBAPP to the packaged dist-webapp directory if Hermes Agent is outside the default macOS Applications folder. CHROMIUM_PATH can point to an existing Chromium executable. Set SHOTS to a directory to save screenshots.

The integration test uses the packaged Hermes Desktop 1.1.2 web renderer with simulated theme registration and no live gateway, private profile, or Electron bridge. Screenshots show that isolated environment, including the disconnected device status.


The renderer tests exercise the desktop controls, all 14 global settings entries in 1.1.2, 17 per-agent controls, navigation, Market, Connections, Library, and the routine editor. Some entries open an external link or require a native desktop service. The tests isolate those requests, so loading, unavailable and error states are expected. No account, model, or machine settings are changed outside the test.
