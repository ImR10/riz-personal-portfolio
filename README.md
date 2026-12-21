# Rizwan’s Portfolio

View Rizwan Hoque’s personal portfolio, built with React and Vite. Explore his work through a simulated terminal that runs in the browser.

## What’s inside

| Command       | What you’ll find                                                         |
| ------------- | ------------------------------------------------------------------------ |
| `whoami`      | My background, and social links                                          |
| `skills`      | Languages, frameworks, and tools I use                                   |
| `experiences` | Different technical experiences I've accumulated across the past 2 years |
| `projects`    | Different personal projects I've tackled in my free time                 |
| `resume`      | My résumé. Type `main` in the folder to open the PDF.                    |
| `contact`     | A message form and links to reach me                                     |

## Navigate the terminal

1. Click **Enter Terminal** or press **Enter** on the welcome screen (Don't worry if you've never used a terminal before, everything is guided).
2. Type `help` to see the commands. Use `help -l` for short descriptions.
3. Type a folder name, such as `projects`, to enter it and list its files. Use `ls` to list them again, then type a filename such as `orbit.txt` and press **Enter**. You can also open a file directly with `/[DIRECTORY]/[NAME].txt`, such as `/projects/rivet.txt`
4. Press **Enter** on an empty prompt or type `cd ..` to go back one level. Use `cd /` to return to the root prompt or `home` to return to the welcome screen.

Names are case-sensitive. Press **Tab** to complete a name, **Shift+Tab** to leave the prompt, or **↑ / ↓** to recall a command. Use `pwd` to see your location and `clear` to clear the transcript.

## Install and run

You’ll need Git, Node.js 22.19 or newer, and npm.

```sh
git clone https://github.com/ImR10/riz-personal-portfolio.git
cd riz-personal-portfolio
npm ci
npm run dev
```

Open the local URL printed by Vite. If PowerShell blocks `npm`, use `npm.cmd`.

To build and preview the production site, run:

```sh
npm run build
npm run preview
```

For static hosting, use `npm run build` as the build command and `dist/` as the publish directory. Set `VITE_SITE_URL` to the full public site URL before building to include its URL and logo in social previews.

To run the browser tests, build first, then run `npx playwright install chromium` and `npm test`.

## Make it your own
Feel free to fork this repo and use it as a template for yourself! A shoutout would be cool too.

Edit [src/data.js](src/data.js) to update the bio, skills, experience, projects, contact links, and résumé path. Put your PDF and images in [public/](public/), and update the page title and description in [index.html](index.html).

The contact form uses [FormSubmit](https://formsubmit.co/help). When hosting your own copy, set your email in `src/data.js`, submit a test from the live site, and confirm the activation email if prompted.

You can host it for free using [Vercel] (https://vercel.com) without having to pay for a custom domain.