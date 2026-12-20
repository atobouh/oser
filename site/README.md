# Building the Directory

Use Node.js 22 or newer and Python 3. Python supplies the local server and ZIP utility. From the repository root run the following commands.

```sh
npm ci
npm test
npm run preview
```

Open [the local site](http://127.0.0.1:4326/). Regenerate with `npm run build` after edits. Only the generated `dist/` directory is published. No account credentials, environment files, Worker functions or database are needed.

The generator reads Markdown from [curriculum](../curriculum/README.md), checks relative links, creates exercise navigation and writes the downloads. The site defaults to dark mode. The small mode script stores only the appearance preference. The home page also recognizes previous hash URLs using [legacy.json](legacy.json).

Cloudflare Pages uses the repository root, the build command `npm run build` and the output folder `dist`. Pull requests run the checks in GitHub Actions.
