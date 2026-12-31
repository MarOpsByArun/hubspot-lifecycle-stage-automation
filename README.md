# HubSpot lifecycle journey

**An animated explanation of how I structure qualification, lifecycle history and recycling.**

I rebuilt this walkthrough from my lifecycle FigJam board and the business rules I clarified for this public example. It follows a fictional contact through all seven stages and a return to Prospect, with a scoring demonstration and alternative journeys.

<a id="animated-lifecycle-walkthrough"></a>

[![Animated excerpt of the lifecycle journey](media/lifecycle-preview.gif)](https://maropsbyarun.github.io/hubspot-lifecycle-stage-automation/lifecycle-workflow.html)

The looping preview is an accelerated excerpt from MQL through Customer. The full video below runs at the intended reading pace and covers all seven stages and the alternative paths. [View a static frame](media/lifecycle-poster.png).

**[Open the live interactive player →](https://maropsbyarun.github.io/hubspot-lifecycle-stage-automation/lifecycle-workflow.html)**

[Watch or download the full video](media/lifecycle-workflow.mp4) · [Download the HTML player](lifecycle-workflow.html) · [Read the complete rules](docs/workflow-rules.md)

Use the live player for play, pause, seeking and chapter selection directly in your browser. You can also download the HTML file and open it locally. The video is silent, 1280 × 720, 20 fps and 2 minutes 10 seconds long. A written transcript is available in the player and [storyboard](docs/storyboard.md).

## The journey

| Number | Stage | Entry condition shown |
| :--- | :--- | :--- |
| 1 | Prospect | A form submission, event import or BDR addition |
| 2 | MQL | TAM fit, eligible buying role and sufficient score |
| 3 | SAL | BDR confirmation of selected required DISCO/MEDPICC criteria |
| 4 | SQL | Confirmed meeting and deal creation |
| 5 | SAO | Requirements gathered and contract sent |
| 6 | Customer | Closed Won and signed contract; payment assumed received |
| 7 | Recycle | Disqualification, Closed Lost, or contract expiry after the grace period, subject to relationship checks |

The animation also shows new event attendance restarting a cycle, a new contact joining an SQL deal, and proposed precedence rules for multiple deals. Companies are associated with lifecycle history; company properties remain unchanged.

## What I am demonstrating

- A separate history record for every stage visit, named with stage, first name and the new lifecycle record ID, such as `prospect-Rahul-78738783`.
- Entry and exit timestamps, per-visit duration, entry source and associations to the relevant contact, company and deal.
- Preserved history when a recycled contact starts another cycle.
- A clear distinction between measured visits and reconstructed history for a newly associated contact.
- Qualification logic that combines fit with engagement rather than treating activity alone as an MQL.

## Public example boundaries

All people, companies, IDs, dates, points, thresholds, visit counts and time windows are fictional. They are illustrative values, not an employer's production configuration or a record of measured campaign results. No employer name, customer data, credentials or private portal identifiers are included.

Negative scoring, exclusions and score decay exist in the wider framework but are intentionally outside this short positive qualification example. Re-entry deduplication, engagement reset details and multiple-deal precedence are **proposed demonstration rules**. The animation does not imply that changing a deal automatically advances every associated contact.

This repository contains animation source, a demonstration state model and explanatory documentation. It does not contain deployable HubSpot API actions. I replaced the earlier implementation example to avoid presenting its behaviour as equivalent to these clarified rules. The previous version remains recoverable through Git history.

## Documentation

- [Workflow rules and record effects](docs/workflow-rules.md)
- [Illustrative lead scoring](docs/illustrative-scoring.md)
- [Storyboard and text transcript](docs/storyboard.md)
- [Validation and limitations](docs/validation.md)

## Run and regenerate

The self-contained HTML player needs only a modern browser. To rebuild the HTML, render stills or encode the video:

```bash
npm install
npm run build
npm test
npm run stills
npm run render
```

Video rendering requires Node.js 20.9 or later and `ffmpeg` on PATH. The renderer uses native Canvas to run the same deterministic drawing code as the browser player. It needs no HubSpot account, API token, browser automation service or network connection while rendering. Font fallback can vary across machines; the delivered video uses Inter. Open the HTML with its controls to inspect another browser's text layout.

The source is divided into `src/model.js` for fictional state, `src/scenes.js` for the chapter timeline, and `src/player.html` for drawing and controls. `scripts/build.cjs` assembles them into `lifecycle-workflow.html`.

**Arun Mohan · Marketing Operations and Analytics**

[View my other projects](https://github.com/MarOpsByArun)
