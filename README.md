# E-Axes: UK disclosure evidence demo

Explore what research adds to nine UK disclosure-policy assessments in the archived 2025 Oxford Climate Policy Monitor. The interface includes a short policy introduction, synthesis, comments for each score and an optional research view.

The literature review remains in progress. Green Claims Code and ESOS Ambition are shown as **Not scored**. All nine Stringency values retain source reconciliation warnings. No corrected OCPM scores are claimed.

The demo is a static website with local fonts and no server or login requirement. GitHub Pages publishes the repository root from `main`; `.nojekyll` preserves the files directly. Open `index.html` or serve this directory with any static web server.

The public copy links to source publications on their original hosts. Local research PDFs, agent logs, browser receipts and the superseded three-policy demo are omitted. `public-source-links.json` records presentation-only URL changes; policy records, score status, commentaries and evidence assessments retain their source values. Some research-ledger metadata describes files retained in the local research archive rather than bundled in this website.

The large screening-ledger download is gzip-compressed; decompress it to obtain the original JSON bytes.

Oxford Climate Policy Monitor data: Oxford Climate Policy Hub, University of Oxford, CC BY 4.0. Records selected and restructured; original values unchanged. Literature cutoff: 27 November 2026. The interface and research synthesis are a separate E-Axes demonstration. Libre Franklin fonts retain their bundled SIL Open Font License in `assets/OFL-Libre-Franklin.txt`.


## Cloud development

The live shareable demo is https://eaxes-uk-disclosure.vercel.app/ . The current Vercel deployment was uploaded independently; GitHub pushes do not automatically publish to it.

Python 3 standard library is sufficient:

```sh
python3 scripts/build.py
bash scripts/preview.sh
```

Use port 3000 through the Cloud environment's authenticated HTTP preview. The app is static and needs no credentials. Edit `src/template.html` for page structure, `assets/` for behavior/styles, and `src/data/*.json` for the four existing evidence/commentary overlays. The builder validates and embeds those JSON files without recomputing scores. On introduction, this authoring split reproduced the published index byte for byte.

Use a task branch, save changes to GitHub, and fetch that branch when starting another session. Previewing is separate from updating the public deployment. The full local literature-review pipeline and private PDF corpus are not part of this public workspace.
