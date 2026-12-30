# Hermes XP development

Hermes XP registers a theme for the redesigned Hermes Desktop shell. It adds the taskbar, Start menu, calendar and Display Properties. Shortcuts use the existing Hermes navigation controls. The plugin stores the color scheme, wallpaper and Control Panel view locally. It makes no external requests. Switching themes removes the extra controls.

## Local build

Use Node.js 22 or later and Python 3 for ZIP packaging.

```sh
npm ci
npm run build
npx playwright install chromium
npm test
python3 scripts/package.py
```

Edit the files in `src/` and commit the rebuilt `desktop/plugin.js` alongside them. The Git installer reads the built entry point directly. The ZIP contains the same plugin and the [XP.css license](XP.css-LICENSE.txt). XP.css 0.2.6 supplies Luna styles and control artwork. The project includes custom SVGs and the generated Meadow wallpaper.

## Renderer checks

The tests use an isolated copy of the packaged renderer with simulated plugin registration, local fixtures and blocked network requests. Set `HERMES_WEBAPP` to the installed `dist-webapp` directory if Hermes Agent is outside the standard macOS Applications folder. Set `CHROMIUM_PATH` to reuse an existing browser. Export `SHOTS` to save captures.

Checks cover theme cleanup, the agent tree, title bars, search spacing, Control Panel, agent settings, Market, Connections, Library and Routines. Offline screens can show unavailable device or network states.

## Manual installation

Quit Hermes or use **Reload desktop plugins** after copying the expanded `hermes-winxp-theme` folder into `~/.hermes/desktop-plugins/`. Use `$HERMES_HOME/desktop-plugins/` for a custom home. Select **Hermes XP** in **Settings → Appearance**. Keep only one copy of the theme installed.

For an update from Git, review the repository again and use **Advanced → Force reinstall**. Back up local plugin changes first. To uninstall, switch themes, remove the plugin folder and reload desktop plugins.

## Demo

[Release assets](https://github.com/Adolanium/hermes-winxp-theme/releases/latest) include the full film, editable project and standalone pipes screensaver. The film uses staged conversations and model activity. Its sound effects and screensaver belong to the demo. Installing the theme leaves chats, agents and audio settings unchanged.
