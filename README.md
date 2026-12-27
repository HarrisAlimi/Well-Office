<p align="center">
  <img src="src/renderer/public/app-icon.png" width="88" height="88" alt="">
</p>
<h1 align="center">Well Office</h1>
<p align="center">Start and stop WellRead, WellWrite, WellShow and WellSheet from one desktop window.</p>
<p align="center">
  <a href="#quick-start">Quick start</a> ·
  <a href="#connect-an-app">Connect an app</a> ·
  <a href="CONTRIBUTING.md">Contribute</a> ·
  <a href="LICENSE">MIT license</a>
</p>

Well Office is an Electron launcher for local development. It finds projects on your computer, remembers folders you choose and shows which apps you started from the launcher.

**This repository contains the launcher only.** You can explore the interface on its own. To open a companion app, you need its source code and dependencies installed separately.

| App | What it opens | Folders checked in your home directory, in order |
| --- | --- | --- |
| WellRead | PDFs and forms | `WellRead`, `FreeReader`, `freereader` |
| WellWrite | Documents | `WellWrite`, `FreeWriter`, `freewriter` |
| WellShow | Slide decks | `WellShow`, `wellshow` |
| WellSheet | Spreadsheets | `WellSheet`, `wellsheet` |

## Quick start

Install Git, Node.js and npm. From a terminal on your desktop, run

```sh
git clone https://github.com/HarrisAlimi/Well-Office.git
cd Well-Office
npm ci
npm run dev
```

On first launch, each card shows **Ready** or **Not found**. If all four say **Not found**, the launcher is running and needs help finding your projects.

## Connect an app

1. Choose **Locate…** on the app’s card and select the folder containing its `package.json`. A saved folder takes priority over the defaults above.
2. Use **Reveal** to check which folder the launcher selected. **Ready** means it found a `package.json`. It doesn't check whether dependencies are installed.
3. Click **Open** to run `npm run dev` in that folder. Use **Stop** to end the process. Quitting the launcher also stops apps it started.

Only open projects you trust. Their scripts run with your account permissions and inherit the launcher’s environment.

### If an app closes immediately

Run `npm run dev` in the **companion project’s folder** to see its error output. Check that its `package.json` defines a `dev` script and follow that project’s installation instructions.

## Local settings and privacy

Well Office saves folder choices in `app-paths.json` inside Electron’s user data directory. To reset all choices, quit the launcher and remove that file. Automatic discovery still works after a reset.

The main window hides full paths. System dialogs opened by **Locate…** and **Reveal** can show usernames and files. Close them before sharing screenshots.

## Contributing

See the [contributor guide](CONTRIBUTING.md) for the project layout, build commands and a short test checklist. Well Office is released under the [MIT license](LICENSE).
