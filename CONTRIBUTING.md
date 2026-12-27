# Contributing to Well Office

Start with the [launcher setup](README.md#quick-start). You can work on the interface without installing any companion apps.

## Where to make changes

| Directory | Responsibility |
| --- | --- |
| `src/main/` | Find projects, store folder choices and manage child processes |
| `src/preload/` | Expose launcher actions to the interface through Electron’s context bridge |
| `src/renderer/src/` | Render React cards, status messages and controls |

Keep absolute paths in the main process. When changing an action, check the preload API and renderer types together.

## Check a change

```sh
npm run typecheck
npm run build
npm run preview
```

For launcher changes, test with a trusted companion project or a temporary empty directory containing this `package.json`. The example starts an idle Node.js process so you can test **Stop** without installing dependencies.

```json
{
  "name": "launcher-test",
  "private": true,
  "scripts": {
    "dev": "node -e \"setInterval(() => {}, 1000)\""
  }
}
```

1. Note the existing folder with **Reveal** if the card is already linked.
2. Cancel **Locate…** and confirm the card stays unchanged. Then select the test folder and check for **Ready**.
3. Click **Open**, wait for **Running**, then click **Stop**. The card should return to **Ready**.
4. Restart the launcher. Check that **Reveal** opens the test folder and the main window shows no absolute path.
5. Restore the original folder with **Locate…** or remove the temporary directory if the card was unlinked.

## Issues and pull requests

Include the operating system, Node.js version, steps to reproduce and what you expected to happen. For a pull request, describe the change and list the checks you ran.

Public reports are searchable. Remove usernames, paths, tokens and private project names from logs and screenshots. Keep local settings, signing keys and environment files out of commits. Check your Git author email before pushing if you want to keep it private.
