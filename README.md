# ORBIT

[Live portfolio](https://harshnaik.pages.dev) · [Ask ORBIT](https://harshnaik.pages.dev/#ask)

Harsh Naik’s interactive portfolio. React and Three.js animate a folded paper sculpture into four project books. A Cloudflare Worker handles recruiter questions using Workers AI.

## Local development

Use Node 24 and npm. Run `npm ci`, `npx wrangler login`, then `npm run dev`. Local AI requests use the authenticated account’s remote Workers AI binding and count toward its quota. No API key belongs in the client.

## Build and deploy

Run `npm run build` for type checking and the client and Worker bundles. Run `npm run deploy` from the repository root to rebuild and publish to the Cloudflare account selected in Wrangler. The deploy script updates the Worker first, then publishes the same frontend to Cloudflare Pages. Pages forwards only `/api/chat` to the Worker through its `CHAT` service binding. Review both `wrangler.jsonc` and `pages/wrangler.jsonc` before deploying a fork. Keep the account on Workers Free to avoid paid overages.

## Data handling

- AI chat sends the current question and up to two previous exchanges to Cloudflare. The app does not persist chat messages. The Worker checks the request origin and size and limits requests per IP. Quick Search handles service failures.
- Quick Search and job matching run in the browser. Sound settings and the one-time greeting marker use browser storage.
- The résumé, portfolio and contact links are public. Keep private material out of client code, assets and AI instructions.
- A browser may require a first click or keypress before playing the welcome. Test with a fresh browser profile and reload to confirm it plays once.


