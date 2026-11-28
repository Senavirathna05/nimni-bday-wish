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

- Keep the restored birthday experience in focused birthday components; retain the target TanStack versions to preserve hosting compatibility.
- Check the surprise password on the server using encrypted settings and an encrypted session; deliver personal letter and gallery data only after unlocking to avoid exposing it in public bundles.
- Use current-project asset pointers for restored media so the site does not depend on the source project remaining accessible.
- Return protected birthday content in the verified unlock response and use secure partitioned cookies on HTTPS; embedded previews may block ordinary cross-site cookies between requests.
- Dispose the piano engine when its provider unmounts and disconnect output when muted; preview updates must not leave orphaned audio playing.
- Start each fresh visit at the birthday gate without restoring content in a route loader; a saved unlock cookie must not skip the welcome sequence.
- Keep celestial discovery rules in a pure module and render its five accessible star controls outside WebGL; discovery and completion work independently of render performance.
- Mount the birthday route without SSR and lazy-load celestial scenes only near the viewport; WebGL requires browser APIs.
