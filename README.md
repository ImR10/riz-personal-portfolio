# Rizwan’s portfolio

A static React and Vite portfolio with a simulated terminal. Commands run entirely in the browser.

## Run locally

Use Node.js 22.19 or newer and npm. From the project folder run

```sh
npm ci
npm run dev
```

Open the local URL Vite prints. In PowerShell, use `npm.cmd` if script execution is disabled.

Press **Enter** or select **Enter Terminal** on the welcome screen. Escape skips its intro animation. Selecting the title bar path returns to the welcome screen. Sound starts muted.

Enter `help` to see the commands and top-level directories. Enter `projects`, `experiences` or `resume` to enter that folder and list its contents. Use `cd/projects` or `cd projects` to enter Projects without listing its contents. Command and file names are case-sensitive. Open `/projects/orbit.txt`, `/projects/mock_depacketizer.txt` or `/experiences/rivet.txt` from anywhere. The shortcut `rivet` opens the Rivet experience, and `orbit` and `ssrl` open ORBIT. Experiences also contains `ssrl.txt`, `climate_ai_research.txt` and `kpmg.txt`. In Resume, enter `main` to find the PDF. Use `ls` to list the current directory and `cd ..`, an empty Enter or Escape to go back one level. Use `cd /` to return to the root prompt, or `home` to end the Terminal session and return to the opening screen. Entering again starts a fresh transcript and history.

Commands like `whoami`, `skills` and `contact` open their own screens. Enter `welcome` to print the welcome banner in the current transcript. Use Up and Down to recall commands. Your system’s reduced-motion setting opens results immediately.

Use `help -l` for command descriptions and `pwd` to print the current directory. With focus in the Terminal, press Ctrl+L to clear the transcript while keeping your current input. You can also enter `clear`.

Press Tab to complete a command or directory from the root prompt, or a file in the current directory. Type an explicit path to complete names in another directory. For example, `cd portfolio/exp/riv` completes to `cd portfolio/exp/rivet.txt`, and Enter opens the card. After completing a directory path such as `cd projects/`, press Tab again to list its contents. If the directory contains exactly one file, Tab fills in its path. Inside a folder, use `ls` to list files. Tab keeps focus in the prompt. Use Shift+Tab to leave it and reach other controls.

## Edit the content

Edit [src/data.js](src/data.js) to update the portfolio. Empty fields display placeholders or omit optional copy.

- **profile** holds your name, school, studies and optional bio.
- **links** takes a plain email address, full social URLs, and a resume URL. Replace `public/syed_hoque_CS_resume.pdf` when the main resume is updated. The Terminal renders the PDF inline, and the resume heading opens the PDF in a new tab.
- **resumes** lists the files in the Resume directory. The `main` entry uses the main resume link. Add a new key with a `title` and `url` to add another version.
- **skills** takes groups with a `category` and an `items` array.
- **experience** holds the filename (`id`), `organization`, `role`, `dates`, `location` and `description` for each entry. External `links` appear in the header. Optional `technologies`, `skills`, `status` and `relatedProjects` appear in the footer. Add keys from `projects` to `relatedProjects` for links to other terminal files.
- **projects** uses case-sensitive keys and optional `filename` and `aliases` for Terminal commands. Use lowercase snake_case for multiword names, or the project's established spelling, such as `dormOS`. For a full card, add a `subtitle`, `details`, `role` and any confirmed `technologies`. `url`, `image` and `alt` are optional. For example, put a screenshot at `public/rivet.webp`, set `image` to `'./rivet.webp'` and describe the screenshot in `alt`.

Everything in the data file and public folder is public after deployment. Use only information you want to share. The custom lettering lives in `src/Welcome.jsx`, the welcome logo in `public/rizwan-logo-pixel.png` and the color variables in `src/styles.css`.

The ORBIT card uses the [UGA Small Satellite Research Lab’s COSMO mission patch](https://smallsat.uga.edu/missions/#cosmo). The SSRL card displays the wordmark from that same patch. The Rivet card uses the supplied Rivet Labs logo.

## Activate contact email

The contact form submits through [FormSubmit](https://formsubmit.co/documentation) to the `Email` address in `src/data.js`. On the hosted site, open `contact` and send a test message. Open the activation email in that inbox and confirm the form. Send another test to verify delivery and that replying addresses the visitor. [FormSubmit activation help](https://formsubmit.co/help)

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
4. Open the published URL on desktop and mobile. Try the Terminal commands and verify that the PDF and images load.

The build uses relative asset paths for hosting under a subdirectory. No server routes or redirect rules are required.

Set `VITE_SITE_URL` to the full public portfolio URL in the host’s build environment to include the canonical URL and logo in link previews. Include the subdirectory if you deploy under one. For local builds, you can set it in `.env.production.local` before building.
