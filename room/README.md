# A little room in Cologne

I built this pixel-art workspace as an interactive companion to my GitHub profile. It is an illustration, not a camera view or a claim about the view from my home.

[Open the live room](https://maropsbyarun.github.io/hubspot-lifecycle-stage-automation/room/)

## In the room

- A window with quarter-lowered blinds and an original pixel illustration of Cologne Cathedral.
- A desk, gaming chair, wide GitHub monitor, MacBook showing LinkedIn, bamboo riser, keyboard and mouse.
- An iPod-style player displaying the Spotify track artwork. Clicking opens the supplied Sunflower track on Spotify. No recording is embedded, fetched or played by the room.
- A desk calendar and clock following Cologne's date and time.

## Time, seasons and weather

The timezone is `Europe/Berlin`, so calendar dates and the clock follow Cologne even when a visitor is abroad. Daylight uses the weather API's Unix sunrise/sunset timestamps when available, with an approximate solar-altitude calculation as fallback. Outdoor foliage follows meteorological seasons.

Weather data is model-based current data from [Open-Meteo](https://open-meteo.com/), refreshed every 15 minutes while the page is open. The browser requests weather for fixed central-Cologne coordinates, never the visitor's location. WMO codes select clear sky, cloud, rain, snow, fog or storm conditions. Winter alone does not force snowfall. Moon shape is an approximate phase illustration, not a precise moonrise or visibility model.

If the API fails or its weather sample is older than 90 minutes, the interface says weather is unavailable and uses estimated daylight. It does not invent a current forecast. Preview controls deliberately show other conditions and label them as previews. The README image is a static illustration; live conditions run in the hosted page.

## Interaction and accessibility

The monitor, laptop and player are normal keyboard-focusable links. Equivalent text links appear below the illustration, especially for small screens. Motion can be paused; the initial motion state respects `prefers-reduced-motion`. Calendar details are available on focus or click. External links open a new tab.

There is no analytics code, visitor geolocation request, browser storage or embedded Spotify iframe. Hosting and weather requests are still network requests. The cover image is stored locally, so it does not contact Spotify until the user follows the track link.

## Files

`scene.js` draws the original 800 × 360 scene with pixel primitives. `weather.js` contains timezone, season, calendar, code classification and solar calculations. `index.html` supplies the controls, links and weather refresh. `sunflower-cover.jpg` is the track thumbnail obtained from Spotify's oEmbed metadata, retained solely as track identification artwork. It is not original artwork by me.

This independent profile scene shares the repository's existing Pages hosting; it is separate from the lifecycle automation project.
