# Enchanted Garden 3D Edition

Independent project. Baseline imported from PrachakTCW_Portfolio at verified 2D review commit ca49a9aa3147ecc43a1da41d153775b7831799d1. Existing portfolio content and Focus Mode remain unchanged. 3D animation and models must be reviewed in separate runnable previews and explicitly selected before integration. No AI-generated assets. Do not replace the original website.

## Development

`npm ci` then `npm run dev`.

## Cloudflare Workers

Connect this repository to a NEW Worker named `prachaktcw-portfolio-3d`. Build: `npm run build`; deploy: `npx wrangler deploy`. Root: repository root. `wrangler.jsonc` targets `dist`. Do not reuse the original Worker. Add a separate R2 bucket only once models are ready, using versioned GLB and textures, license records, and CORS scoped to the site. No credentials committed. The original analytics tag has been removed pending a separate analytics configuration.

## Review policy

Preserve portfolio content, research, resume, and Focus Mode. Load the future 3D scene lazily only outside Focus Mode. Review each element (trees, flowers, water, fish, dragons, waterfall, sky) in actual interactive previews before integrating. Baseline uses original 2D assets until approval. Existing discovery data is origin-local; no automatic cross-site progress migration.
