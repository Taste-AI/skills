# Taste Engine for Claude

Search expert-curated design references (websites and graphic assets), find designs with a similar look, extract a brand from a website, a brand guidelines PDF, a marketing piece or a set of photos, and check how closely a page follows a brand. Sends selected source URLs and search queries to Taste Engine, which fetches the referenced content for analysis. Local preview content is shared through the Taste Labs tunnel (tunnel.tasting.dev) only with your approval.

## Skills

- [brand-adherence](skills/brand-adherence/SKILL.md)
- [brand-search](skills/brand-search/SKILL.md)
- [taste-director](skills/taste-director/SKILL.md)

## Connection

The bundled `.mcp.json` connects to `https://mcp.tastelabs.com/mcp`. Complete the browser sign-in to your Taste Engine account. See the [MCP docs](https://docs.tastelabs.com) for connection help.

## Data sharing and local previews

MCP calls send source URLs, task-specific search queries and job parameters to [Taste Engine](https://mcp.tastelabs.com/mcp). Taste Engine fetches the referenced websites, PDFs or images and processes their content and visual assets for extraction, search or brand-adherence analysis. Use public references relevant to the task; share private sources only with the user's approval.

The adherence verifier fetches both pages from their URLs. Prefer an already deployed or approved preview URL. A localhost preview can be shared through the Taste Labs SSH tunnel, but this is optional: before starting a local server or tunnel for sharing, the agent must explain the preview folder, port, destination and content exposed, and obtain the user's approval for that scope. If the user declines, continue the local work and report that the remote check was skipped.

The SSH connection to `tunnel.tasting.dev` lets Taste Engine request the page content and assets served on the approved localhost port, not just the single URL submitted for a check. Serve only the intended preview output, with no repository root, secrets, private application routes or symlinks to files outside the approved folder. The [brand-adherence instructions](skills/brand-adherence/SKILL.md) use an explicit preview directory and bind the static server to loopback.

The printed `http://crawl-<uuid>` address is a private tunnel alias used by Taste Engine. Keep the tunnel open only during the approved analysis. On completion, failure or cancellation, stop SSH and any preview server started for this task; leave pre-existing user services running. The one-hour deadline is a fallback, not the cleanup step. Renewing the same tunnel for the same approved task is allowed; get fresh approval if the folder, port, destination or data being shared changes.

## Support

Contact [support@tastelabs.com](mailto:support@tastelabs.com).
