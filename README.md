# Public Research Dashboard

This folder is the **publication surface only**. It is designed to be copied into a separate public repository (recommended name: \`global-macro-dashboard-public\`) and hosted as a static GitHub Pages site.

## Current state

- Front end: plain HTML, CSS and JavaScript; no build system or third-party runtime dependency.
- Snapshot: deliberately empty and marked \`UNPUBLISHED\`.
- Deployment: not enabled from this private core repository.
- Public data: must be added only through an owner-approved release snapshot.

## Why this folder is isolated

The source repository contains internal research, pipeline artifacts, historical evidence and workflow configuration. Do **not** point a public website to the source repository's \`data/\`, \`.github/workflows/\`, scripts or research archives. Do not copy the private repository wholesale to a public repository.

## Publishing procedure

1. Create a separate public repository named \`global-macro-dashboard-public\`.
2. Copy only the contents of this \`public-dashboard/\` folder to the root of that repository.
3. Verify the snapshot is approved, has source URLs, observation timestamps, units and freshness labels.
4. Run \`python scripts/validate_snapshot.py\` before publishing.
5. In the public repository, enable GitHub Pages from the \`main\` branch and root folder.
6. Open the published site on desktop and mobile; verify every value and source link.
7. Record the public release commit and URL in the private core repository.

## Snapshot contract

See \`data/public_snapshot.json\` for the schema example. Null values mean unavailable/not published, never zero. Only fields explicitly defined in this schema may be exported. Never include secrets, account identifiers, private URLs, unpublished analysis, broker credentials or personal information.

## Local preview

Run a local static web server from this folder, for example:

\`\`\`sh
python -m http.server 8000
\`\`\`

Then open \`http://localhost:8000\`. Fetch-based loading may not work when opening the HTML directly as a file URL.
