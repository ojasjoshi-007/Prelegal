# Prelegal

Prelegal is a Next.js prototype for drafting a mutual non-disclosure agreement (NDA). It turns the Common Paper template into an editable form with a live preview and an exportable draft.

## Run locally

You’ll need [Node.js](https://nodejs.org/) 20.9 or newer and npm.

```bash
git clone https://github.com/ojasjoshi-007/Prelegal.git
cd Prelegal
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Draft an NDA

1. Enter the legal names, signatories, and notice addresses for both parties.
2. Set the purpose, effective date, agreement duration, confidentiality period, and jurisdiction. Add any modifications to the standard terms.
3. Review the cover page and expand **Show standard terms** to read the full agreement.
4. Select **Download Markdown** to get an editable `.md` file, or **Print / PDF** to save a PDF through your browser’s print dialog. Both exports include the cover page and standard terms.

Draft details stay in the current browser tab and are cleared on reload. Download a copy before leaving the page if you want to keep your work.

## Repository guide

| Path | Contents |
| --- | --- |
| [`app/`](app/) | Next.js application, NDA editor, and cover-page generation |
| [`templates/`](templates/) | Common Paper templates, including the mutual NDA cover page and standard terms |
| [`catalog.json`](catalog.json) | Template names, descriptions, and filenames |

## Development checks

```bash
npm run typecheck   # Check TypeScript types
npm run build       # Create a production build
npm start           # Serve the production build
```

Stop the development server before running `npm start` if both would use port `3000`.

## Template attribution

The builder adapts the [Common Paper Mutual NDA v1.0 cover page](templates/Mutual-NDA-coverpage.md) to accompany the bundled [v1.1 standard terms](templates/Mutual-NDA.md). The templates are available under [CC BY 4.0](templates/LICENSE.txt).
