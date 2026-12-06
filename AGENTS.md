<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- Farm data works offline from the browser store (`src/lib/farm/store.ts`); when signed in it is mirrored to the per-account `farm_data` row by `src/lib/farm/cloud-sync.ts`, so records survive device loss while the app stays offline-first.
- Dashboard numbers come only from pure functions in `src/lib/farm/calc.ts` (covered by `calc.test.ts`); pages never compute totals inline, so every view stays consistent.
- Entry popups are mounted once in `__root.tsx` and opened through `useForms()`, so any page can open any form.
- Offline: `vite-plugin-pwa` generateSW limited to the client environment, writing `dist/client/sw.js`; the only registrar is `src/lib/pwa.ts`, which refuses dev/preview/iframe hosts.
- Marathi text never gets letter-spacing or uppercase utilities; tracking breaks Devanagari conjuncts.
- Batch management lives in a dedicated farm component mounted on More; completing or reopening only patches status, preserving every historical record.
- Keep purchase details in `src/lib/plans.ts` so all plan entry points share the same prices and destinations.
- DOM translation tracks each text node's last output independently so live numeric updates cannot be mistaken for another node's translation.
- Start the single DOM translator after a leaf page's title/section-header effect signals readiness, never before lazy page hydration.
