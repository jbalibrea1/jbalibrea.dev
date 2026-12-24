# AGENTS.md

## Project Overview

**jbalibrea.dev** — Personal portfolio and Spanish-language technical blog for Jorge Balibrea (full-stack developer), deployed at `https://jbalibrea.dev`. Fully static Astro site with a standalone Cloudflare Worker handling the contact form.

## Tech Stack

- **Language**: TypeScript (`astro/tsconfigs/strict`, TS 6 in web; TS 7 in `worker/contact/`)
- **Runtime/Package manager**: Node >= 22 (`.nvmrc`: 22; CI/Docker: Node 26) + **pnpm** (`10.18.0`) — use only `pnpm`
- **Framework**: Astro 7 (static output, Content Layer, View Transitions) + MDX
- **Frontend**: Astro components + Tailwind CSS v4 (`@tailwindcss/vite`, configured in `src/styles/global.css`) + React 19 only where interactivity requires an island (`src/components/Contact.tsx`)
- **Search & SEO**: Pagefind (index generated at build time, UI at `/blog/search`), `@astrojs/sitemap`, `@astrojs/rss`, Open Graph PNG cards generated with Satori (`src/pages/og/[slug].png.ts`)
- **Contact backend**: Cloudflare Worker (`worker/contact/`, standalone pnpm project) with Cloudflare Turnstile, IP rate limiting and Resend
- **Validation**: `astro/zod` (content collection schema in `src/content.config.ts`)
- **Linter**: ESLint 10 (`typescript-eslint`, `eslint-plugin-astro`, `eslint-plugin-jsx-a11y`, `eslint-plugin-react-hooks`, `no-console: error`)
- **Formatter**: Prettier (`prettier-plugin-astro`)
- **Deployment**: Docker + nginx (port 4321, config inlined in `Dockerfile`) on VPS behind Traefik via GitHub Actions + GHCR

## Project Structure

```text
src/
├── assets/               # Optimized images (profile, project previews)
├── components/           # Astro components + React island (Contact.tsx)
│   └── TOC/              # Table of contents components & client script
├── content/
│   └── posts/            # Blog posts (.mdx or <slug>/index.mdx with colocated assets)
├── content.config.ts     # Content Layer collection schema (glob loader, astro/zod)
├── data/
│   └── githubProjects.ts # Static data driving the /repositories page
├── interfaces/           # Shared TypeScript interfaces
├── layouts/              # BaseLayout -> BlogLayout / MarkdownPostLayout
├── pages/                # File-based routes (index, blog/, contact/, repositories/, 404, rss.xml.js, og/[slug].png.ts)
├── styles/               # Tailwind v4 entry (global.css), fonts.css, markdown.css
├── utils/                # Small utilities (cn, dates, sorting, canonical URL, pagination)
├── config.ts             # Pagination sizes (SITE)
└── constants.ts          # Giscus configuration (GISCUS)
plugins/                  # Custom Remark/Shiki plugins (admonitions, reading-time, shiki-trans)
public/                   # Static unhashed assets (fonts, icons, favicons, robots.txt)
worker/contact/           # Standalone Cloudflare Worker for the contact form
```

## Architecture

- **Fully static**: no adapter and no server routes; `pnpm build` outputs plain HTML/CSS/JS and the Pagefind index to `dist/`. The Docker image serves `dist/` with nginx on port 4321 (config inlined in `Dockerfile`; VPS reverse proxy is Traefik).
- **Contact flow**: `src/components/Contact.tsx` (React island) renders a Cloudflare Turnstile widget and POSTs JSON (`name`, `email`, `message`, `botcheck`, `token`) from the browser to the Cloudflare Worker in `worker/contact/`. The Worker validates the payload, enforces IP rate limiting, verifies Turnstile and sends two emails via Resend from `contact@alerts.jbalibrea.dev` (notification + autoreply with `reply-to` from the `CONTACT_REPLY_TO` secret).
  - Site env vars (public, inlined at build time; Docker build ARGs and GitHub secrets): `PUBLIC_CONTACT_ENDPOINT`, `PUBLIC_TURNSTILE_SITE_KEY`.
  - Worker secrets (`wrangler secret put`): `RESEND_API_KEY`, `TURNSTILE_SECRET`, `CONTACT_TO`, `CONTACT_REPLY_TO`. The public contact address is never written whole in the HTML: `src/components/RevealEmail.astro` assembles it on click from `CONTACT_EMAIL` in `src/constants.ts`.
- **Blog content**: `src/content/posts/*.mdx` or `<slug>/index.mdx` with colocated assets; schema in `src/content.config.ts` (entry `id` is the slug; tags are lowercased and deduplicated; posts sort by `pubDateTime`, `modDateTime` only displays an updated date). Routes under `src/pages/blog/` cover listing, pagination, archive, tags and Pagefind search (`/blog/search`). Page sizes live in `src/config.ts` (`SITE`).
- **Markdown pipeline**: configured in `astro.config.mjs` via `markdown.processor: unified({...})` (`@astrojs/markdown-remark`) and custom plugins in `plugins/`: `remark-toc` (heading `"Tabla de contenidos"`), `remark-reading-time`, `remark-directive`, `remark-admonitions` (GitHub-style `> [!NOTE]` callouts), Shiki dual themes (`github-light`/`github-dark`) with `plugins/shiki-trans.ts` (copy button and style tweaks), accessible emojis, and external links opening in new tabs.
- **Layouts, comments & static data**: `BaseLayout` (site shell) → `BlogLayout` / `MarkdownPostLayout`. Blog comments use Giscus in pure Astro (`src/components/PostComment.astro`, config in `src/constants.ts`). The `/repositories` page is driven by `src/data/githubProjects.ts`, not the GitHub API.
- **Path aliases**: `tsconfig.json` maps `@*` → `./src/*` (e.g. `@components/Contact.tsx`, `@utils/cn`, `@layouts/BaseLayout.astro`, `@/interfaces/Github`).

## Commands

```bash
pnpm dev                              # Astro dev server on :4321 (search requires a build)
pnpm build                            # astro check + astro build + pagefind --site dist
pnpm preview                          # preview production build (including Pagefind search)
pnpm lint                             # ESLint (TS, Astro, jsx-a11y, react-hooks, no-console)
pnpm format                           # Prettier write
pnpm format:check                     # Prettier check (run in CI)
docker compose -f docker-compose.dev.yml up  # dev via Docker

# Contact Worker (standalone project in worker/contact/)
pnpm --dir worker/contact install
pnpm --dir worker/contact dev         # wrangler dev on :8787
pnpm --dir worker/contact typecheck   # tsc --noEmit
pnpm --dir worker/contact deploy      # wrangler deploy
```

Run `pnpm lint`, `pnpm format:check` and `pnpm build` after every coding task (plus `pnpm --dir worker/contact typecheck` when changing `worker/contact/`).

## CI/CD

- **Branches**: day-to-day work happens on `develop`; `main` is production (changes enter via PR).
- **PR CI** (`.github/workflows/ci.yml`): runs `pnpm lint`, `pnpm format:check`, `pnpm build` (with placeholder `PUBLIC_*` env vars) and `pnpm --dir worker/contact typecheck`.
- **Site deploy** (`.github/workflows/deploy.yml`): builds and pushes the Docker image to GHCR (`latest` on `main`, `pre` on `develop`, plus commit SHA) and redeploys on the VPS via SSH on pushes to `main` and `develop`. Include `[skip ci]` in the commit message to skip.
- **Worker deploy** (`.github/workflows/deploy-worker.yml`): deploys `worker/contact/` to Cloudflare on pushes to `main` touching `worker/contact/**` (or manual `workflow_dispatch`).

## Critical Rules

### Destructive actions need explicit approval

Explain the impact and wait for confirmation before: `git reset --hard`, `git checkout -- .` / `git restore .`, `git clean -fd`, `git stash`, force pushes, deleting files outside the task, or repo-wide autofixers (`eslint --fix` / `prettier --write .` over unrelated files).

### Scope

Only touch files related to the task. Leave unrelated lint/type errors alone and mention them instead.

### Imports

- Import from the source file; never re-export "for backward compatibility". When moving code, update all imports.
- Avoid barrel imports for large libraries; import the specific module.
- Use the project's path alias (`@*` → `./src/*`) instead of deep relative paths.

### Type safety

- No `any`, no unsafe `as Type` to silence the compiler. Use `unknown` + narrowing, or explicit interfaces.
- Use `astro/zod` for Astro content schemas; don't mix validation libraries.
- Don't leave `console.*` calls in site code (`no-console: error` in ESLint).

### Async

Run independent async operations with `Promise.all()`; don't await them sequentially.

### UI

- Default to pure Astro components; only add a React island when client-side interactivity genuinely requires it.
- Use the semantic OKLCH theme tokens in `src/styles/global.css` (`bg-bg-color`, `bg-surface`, `bg-surface-2`, `border-border-color`, `text-text-color`, `text-text-muted`, `text-text-subtle`, `text-accent`, `text-accent-2`) so light and `.dark` modes stay consistent; avoid hardcoded colors.
- Keep inline/client scripts compatible with Astro View Transitions (`astro:page-load` and `astro:before-swap` cleanup), keyboard focus (`jsx-a11y`), and `prefers-reduced-motion`.

## Testing Strategy

There is currently no automated test suite. Do not add a test runner or Playwright without asking.

- **Verification loop**: a change is done only when the relevant checks pass:
  - Web: `pnpm lint`, `pnpm format:check`, `pnpm build` (includes `astro check` and Pagefind indexing)
  - Worker (when `worker/contact/` changes): `pnpm --dir worker/contact typecheck`

## Git Worktrees

Worktrees don't share `node_modules`: run `pnpm install` first (and `pnpm --dir worker/contact install` if working on the worker). Quote paths with brackets in shell: `"src/pages/blog/[...slug].astro"`, `"src/pages/og/[slug].png.ts"`.
