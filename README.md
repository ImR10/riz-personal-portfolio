# Rizwan’s portfolio

A static React and Vite site with a simulated terminal and a split IDE view. Both read the same data. Commands run entirely in the browser. There is no shell access, account, database or API key.

## Run locally

Use Node.js 22.19 or newer and npm. From the project folder run

```sh
npm ci
npm run dev
```

Open the local URL Vite prints. In PowerShell, use `npm.cmd` if script execution is disabled.

Press **N** for Terminal or **Y** for IDE. Escape or Enter skips the intro. The title bar path replays the welcome screen. Sound starts muted. The footer switches modes while preserving terminal history.

Enter `help` to print the available commands and top-level directories, or `ls` to list the current directory. Folder names end in `/`. Use `cd projects`, `cd experiences` and `cd resume` to change the path shown in the prompt. Inside Projects, enter a name such as `rivet`, `orbit`, `nutrislice` or `dormOS`. Inside Resume, enter `swe`. Use `cd ..`, an empty Enter or Escape to go back one level. Use `cd /` to return to `~/rizwan/portfolio` and `switch` to enter IDE mode.

Enter a folder name by itself to list its contents without changing directories. You can then enter a file name such as `rivet` or `swe` directly.

Commands like `whoami`, `skills` and `contact` open their own screens. Enter `welcome` to replay the Terminal intro and use Up and Down to recall commands. Your system’s reduced-motion setting opens results immediately.

Press Tab to complete a partial command, directory or project name. After completing a directory path such as `cd projects/`, press Tab again to list its contents without entering it.

## Edit the content

Edit [src/data.js](src/data.js) for both modes. Empty fields display placeholders or omit optional copy.

- **profile** holds your name, school, studies and optional bio.
- **links** takes a plain email address, full GitHub and LinkedIn URLs, and a resume URL. Put a PDF at `public/resume.pdf` and set `Resume` to `'./resume.pdf'` to host it here.
- **resumes** lists the files in the Resume directory. The `swe` entry uses the main resume link. Add a new key with a `title` and `url` to add another version.
- **skills** takes an array of strings.
- **experience** takes an array of objects with `role`, `organization`, `dates` and `description` strings.
- **projects** uses lowercase keys and optional `aliases` for Terminal commands. Copy an existing entry to add a project. Fill in its summary, details, project URL and screenshot. For example, put a screenshot at `public/rivet.webp`, set `image` to `'./rivet.webp'` and describe the screenshot in `alt`.

Everything in the data file and public folder is public after deployment. Use only information you want to share. The custom lettering lives in `src/Welcome.jsx`, the welcome logo in `public/rizwan-logo-pixel.png` and the color variables in `src/styles.css`.

## Build and check

```sh
npm run build
npm run preview
```

Open the preview URL. Stop preview with Ctrl+C. Rebuild after each content change. The browser tests start a separate local server for the built files.

```sh
npx playwright install chromium
npm test
```

On Windows with Microsoft Edge already installed, you can skip the Chromium download and use PowerShell.

```powershell
$env:PW_CHANNEL = 'msedge'
npm.cmd test
```

## Publish

1. Fill in the missing content, rebuild and check the project, contact and resume links.
2. Upload the contents of `dist/` to a static host so `index.html` sits at the site root. For drag-and-drop hosting, select the entire `dist` folder.
3. For Git-based hosting, connect your repository, use `npm run build` as the build command and `dist` as the publish directory. Use the same Node version as local development.
4. Open the published URL on desktop and mobile. Check both modes and verify that the PDF and images load.

The build uses relative asset paths for hosting under a subdirectory. No server routes or redirect rules are required.
