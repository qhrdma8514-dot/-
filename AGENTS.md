# HR SOUND maintenance

- Preserve existing design, pricing, portfolio ordering, Google Calendar integration and Artmug iframe bridge unless explicitly requested.
- Before each change create a backup branch from current main and a separate working branch.
- Never merge or deploy without owner approval. Do not force-push main.
- Check video embed and external link IDs, estimate rates, mobile layout, calendar and Artmug navigation before merge.
- Do not publish customer data or new credentials. Existing browser API key restrictions must be checked by the owner.
- Keep changes small and reversible.

- Edit data/portfolio.json, data/pricing.json, data/equipment.json and templates rather than generated files. Run `node build.mjs` then `node build.mjs --check` and commit generated index.html and script.js together. Pricing arrays are [edit base, edit additional person, mix base, mix additional person].
- Append new portfolio videos at the end of their requested category unless the owner explicitly specifies a different position.
