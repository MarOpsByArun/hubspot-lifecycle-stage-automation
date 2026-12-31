# Validation and limitations

## Automated checks

`npm test` checks:

- TAM and eligible-role gates cannot be bypassed by a high score.
- The fictional contributions total exactly 70.
- The journey visits Prospect, MQL, SAL, SQL, SAO, Customer, Recycle and Prospect again.
- A new record is created per visit, with only one open record per fictional contact.
- The record name contains the lifecycle record ID.
- Measured duration equals exit minus entry.
- Re-entry creates cycle two, resets engagement and preserves history.
- Duplicate event values do not restart a cycle.
- New-contact catch-up creates the required reconstructed records with object associations.
- Active customers and stronger active deals receive the proposed precedence.
- Calendar-month grace periods and renewal/other-contract protection behave as documented.
- The drawing contains no text overlaps or text outside the 1280 × 720 canvas in samples taken every quarter second.
- Chapter states match the intended stage and arbitrary seeking is deterministic.

## Visual review

Chapter stills, the qualification sequence, commercial transitions and the final frame were inspected for hierarchy, readable labels, timestamps, associations and agreement with the storyboard. The final composition holds still for reading. The delivered MP4 is silent and has no music.

## What this does not verify

I have not connected this demonstration to a live HubSpot portal. The tests verify fictional model behaviour and rendering, not real workflow enrolment, API permissions, subscription features, messaging consent or production concurrency. The native Canvas renderer was used because the installed Chromium launcher lacked its browser binary and browser downloads were blocked. Interactive browser controls are included, but were not exercised in a browser in this environment.

The source uses system font fallback rather than downloading a font at playback. Different browser fonts can alter line lengths. The MP4 has fixed rendered typography. On a small screen, use full-screen video or the text transcript; the canvas scales rather than reflowing its internal layout.

The reviewed replacement was published to the main branch through [pull request #1](https://github.com/MarOpsByArun/hubspot-lifecycle-stage-automation/pull/1) after approval. The earlier HubSpot API scripts and walkthrough were removed so they cannot be mistaken for an implementation of the clarified rules. Previous versions remain recoverable through Git history.
