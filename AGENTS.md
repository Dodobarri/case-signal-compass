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

- Keep overview-only value splitting and shared frozen-corpus stage matching in a browser-safe presentation helper; map markers and the stepper must use the same case-insensitive node matching because the corpus has no geographic keys.
- Apply map direction and confidence filters once in the map parent and pass the resulting corpus to both popup matching and stage summaries so counts and risk borders cannot diverge; keep these filters local to the map.
- Select Backtest events in a browser-safe helper within the displayed timeline window so eligibility, date ordering and the hard cap stay independently testable.
- Signal Feed dropdowns intersect with family selection through its browser-safe filter helper; share KPI selection with overview card navigation so both entry points and clearing stay synchronized, while direction and confidence remain local to the feed.
- Keep the shared fixed header and footer in ProductShell around the root Outlet; reserve responsive header space there so existing tab components remain untouched.
- Keep analyst playback state and timers inside the presentation shell with viewport activation and timer cleanup; scripted interactions must never invoke dashboard logic or external services.
- Keep map-demo geography and eligible signal snapshots presentation-local, dynamically load Leaflet after hydration, and render the untouched dashboard natively as PresentationEntry children after the finale; this isolates scripted playback and replay from production state.
