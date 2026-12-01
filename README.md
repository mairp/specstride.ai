# specstride.ai

The website of Specstride, development governance for coding agents. It covers the engine
[mairp/specstride-core](https://github.com/mairp/specstride-core), the foundation, and the three hosts
built on it: the Claude Code plugin [mairp/specstride-plugin](https://github.com/mairp/specstride-plugin)
(the lead product), the dsh host [mairp/specstride-dsh](https://github.com/mairp/specstride-dsh) and the
Hermes host [mairp/specstride-hermes](https://github.com/mairp/specstride-hermes). Live at
**https://specstride.ai**. Any of them installs with one command,
`curl -fsSL https://specstride.ai/install.sh | bash -s -- <plugin|dsh|hermes|core>` (the script is
`public/install.sh`).

It is also a template. Products, hosts, harnesses, FAQ entries and install paths are
data in `src/content/`; pages render from them. Adding a product is one Markdown file. See
[TEMPLATE.md](TEMPLATE.md).

> The **website and template** in this repository are MIT-licensed. **Specstride itself** (the
> plugin, the dsh host and the core) is licensed under
> [Apache-2.0](https://github.com/mairp/specstride-plugin/blob/main/LICENSE).

## Run it locally

Needs Node.js 22 or newer.

```sh
npm ci
npm run dev        # http://localhost:4321
npm run build      # regenerates the ASCII art, icons and OG image, then builds to dist/
npm run check      # astro check (types and templates)
npm run preview    # serve dist/
```

`npm run build` fetches the star count and latest release of `mairp/specstride-plugin` from the
GitHub API. Offline, or with `SITE_OFFLINE=1`, the site builds without them.

## Quality checks

```sh
npx wrangler dev --port 8788              # serve dist/ through the Worker, headers included
node scripts/screens.mjs http://127.0.0.1:8788   # screenshots at 390/768/1440 px, both themes, into .review/
node scripts/a11y.mjs http://127.0.0.1:8788      # axe-core on every page, both themes
npx linkinator http://127.0.0.1:8788/ --recurse  # links
npx lighthouse http://127.0.0.1:8788/            # mobile Lighthouse
```

CI (`.github/workflows/ci.yml`) runs the build, `astro check`, the link check and Lighthouse CI on
every pull request and on `main`.

## Deploy

The site is a Cloudflare Worker with static assets (`wrangler.jsonc`, Worker `specstride-site`) on the
custom domains `specstride.ai` and `www.specstride.ai`. `worker/index.js` redirects `www` to the
apex and `/ecosystem/` to the home page's agents section. Deploys run from a trusted machine, not CI:

```sh
npm run deploy     # builds, then `wrangler deploy` with credentials from ~/.cf-admin.env
```

The env file holds `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` and never enters the repository
(`CF_ENV_FILE` points elsewhere). Which build ships is decided by the `site-mode` file: `live` ships
the full site, `construction` ships only the placeholder (`wrangler.construction.jsonc`).

**Deploy from CI (optional).** The `deploy` job in `ci.yml` ships every push to `main` once two
repository secrets exist: `CLOUDFLARE_DEPLOY_TOKEN`, a token with only *Account → Workers Scripts:
Edit* on this account, and `CLOUDFLARE_ACCOUNT_ID`. It uploads a new version of the Worker and
deploys it with `wrangler versions upload` / `versions deploy`, which leave the custom domains alone,
so the token needs no zone permission. Without the secrets the job is skipped. Security headers are in `public/_headers`. Zone settings, DNS and the
`www` redirect are described in [DECISIONS.md](DECISIONS.md#cloudflare).

## Layout

```
src/content/        data: products/*.md, hosts, harnesses, faq, install (YAML)
src/content.config.ts   the Zod schemas for all of it
src/components/     Terminal, InstallTabs, HeroRun, ClaudeSession, InstallCommand, LoopDiagram, HeroLens, ...
src/pages/          /, /install, /docs, /products/[id], 404
src/styles/tokens.css   every colour and size, dark and light
scripts/            ASCII art, OG image and font generators; screenshot and a11y checks; deploy
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Decisions and their reasons are in
[DECISIONS.md](DECISIONS.md).
