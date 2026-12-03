# Website development conventions

- All hyperlinks (`a[href]`), except the main navigation bar, must open in a new tab using `target="_blank" rel="noopener noreferrer"`.
- Apply this to static HTML, dynamically generated links, and HTML loaded from JSON or BibTeX. Use `link()` or `configureLink()` from `assets/js/core/data.js` on redesigned pages.
- Preserve existing JSON and BibTeX sources. Apply link behavior during rendering.
- Standalone applications retain their own implementation until explicitly migrated.

- Remove replaced legacy markup, scripts and unused dependencies once the replacement is available. Preserve source data and use Git history rather than backup copies.

- All redesigned academic pages use the shared site header, including the compact time-series animation.

- Main navbar links navigate in the current tab; mark them with `data-same-tab="true"`.

- Keep standalone applications, published course materials, research PDFs and Google verification files intact unless explicitly retired. Do not treat absence of an internal link as proof that a public resource is unused.
