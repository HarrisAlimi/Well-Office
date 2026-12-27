# Well Office

One launcher for the Well Office suite:

- **WellRead** — PDFs
- **WellWrite** — documents
- **WellShow** — slides
- **WellSheet** — spreadsheets

## Develop

Install Node.js and npm. This repository contains the launcher only. Each companion app needs its own local checkout with dependencies installed and a working `dev` script. Only open projects you trust. The launcher runs their scripts with your account permissions and environment.

```bash
npm ci
npm run dev
```

Click **Open** on a card to start that app with `npm run dev` in its project folder.

Default lookup paths (first match wins):

| App | Folders |
| --- | --- |
| WellRead | `~/WellRead`, `~/FreeReader` |
| WellWrite | `~/WellWrite`, `~/FreeWriter` |
| WellShow | `~/WellShow` |
| WellSheet | `~/WellSheet` |

Use **Locate…** if a project lives elsewhere. Paths are saved in the app’s user data.

## Privacy

The launcher stores selected directories in `app-paths.json` in Electron’s user data directory. The main window hides full paths. **Locate** and **Reveal** open system windows that can show your username and files. Close those windows before sharing screenshots. Remove the settings file while the launcher is closed to clear overrides.

Before submitting a bug report, check logs and screenshots for personal information. Never attach local settings, credentials or signing keys.

## Development checks

Run `npm run typecheck` and `npm run build` before submitting changes. To test the launcher manually, locate a trusted companion project, confirm the card displays no absolute path, then try Open, Stop and Reveal.

## License

[MIT](LICENSE)
