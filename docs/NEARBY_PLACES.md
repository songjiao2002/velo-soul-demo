# Personality-based nearby places and cycling routes

A bicycle QR opens the original encounter screen and requests location. Once the app receives a fresh, sufficiently accurate fix, it checks nearby places and speaks an invitation in the character's selected voice when the conversation is quiet. The camera and encounter screens use their existing controls. If the browser needs a gesture to play sound, tapping the existing start control or the page unlocks playback.

| Character | Preferred real place categories |
| --- | --- |
| Mori / 모리 (`lumi`, curious) | Museums, galleries, sights, history, public art, viewpoints |
| Lulu / 루루 (`mori`, relaxed) | Parks, gardens, nature reserves, viewpoints |
| Popo / 포포 (`bori`, foodie) | Cafés, bakeries, restaurants, ice cream, food courts |

`POST /api/places/nearby` queries named OpenStreetMap places through Overpass. Each search requires a GPS fix no older than 30 seconds and accuracy no worse than 60 m. The server sends the provider a roughly 200 m grid location, searches a 2.3 km radius to cover the grid edge, then filters to a true 2 km straight-line radius. Category preference and proximity determine the first five candidates. Missing results stay empty; no fictional fallback places are inserted. Current opening, menus and reviews are not verified.

If Overpass is busy or exceeds 5.5 seconds, the same lookup reads real, named point-of-interest features from **OpenFreeMap**, the app's existing OpenStreetMap map provider. Only map tile coordinates for the surrounding area leave the server. A bounded tile set covers the 2.3 km area; private/indoor access is not verified from map labels. Names, categories and coordinates come from the decoded vector tile, not a language model. Tile data can lag recent edits and does not prove a place is open. `provider` identifies which source actually answered. Map tiles are cached for an hour, with at most 64 decoded tiles retained; metadata refreshes hourly so weekly map URLs are not hard-coded. No search falls back to invented places.

Each search gets an opaque, short-lived server reference. Qwen receives only candidates resolved from that reference for the matching character, with names marked as untrusted data. Exact rider coordinates are not included in the chat prompt. Automatic invitations use the verified place name and distance, wait for a quiet conversation, do not repeat the same place in the session, and have a three-minute minimum gap. Search refreshes after at least five minutes and 400 m of movement. Pause suggestions, change characters, leave the ride or lose a fresh GPS fix to suspend activity.

Stationary searches renew after 25 minutes. A provider failure retries after a minute while the session is active. Matching map labels within 75 m are merged.

A stated destination stays the final goal while the companion may invite the rider to one nearby stop. Going directly pauses detours. Asking “where should we go?” invites the character to pick a place. Accepting a stopover keeps the final goal. The conversation can use the last verified invitation to resolve a reference such as “there”. For an unknown place or branch, it asks for clarification.

The cycling route API still accepts a server-issued candidate ID and search reference for a BRouter trekking preview. The original riding UI uses spoken invitations.

## Data and operating limits

- Precise location reaches this server for distance filtering and route planning after opening a character and granting location access. The full recorded trail is not sent. The search reference retains candidate places and calculated distances, not the rider's exact search coordinates. Area caches expire after 30 minutes, with background cleanup within another minute; location is not written to application logs or the journey database by this feature.
- Default endpoints: `https://overpass-api.de/api/interpreter` and `https://brouter.de/brouter`. Operator environment variables `OVERPASS_URL` and `BROUTER_URL` can select a compatible provider or owned instance. No new user API key is required for this low-volume research demo.
- Areas are cached/coalesced for 30 minutes. This deployment caps search cache misses at 80/day, route requests at 100/day and concurrent lookup/route operations at two. Map tile downloads are sequential per lookup, with an 18-second total deadline. These are application safeguards, not provider quotas or a service guarantee. When both sources fail, the companion waits before retrying. Use provisioned or owned services before a larger study.
- Attribution: [OpenStreetMap contributors, ODbL](https://www.openstreetmap.org/copyright), [OpenFreeMap](https://openfreemap.org/), [OpenMapTiles](https://openmaptiles.org/), [Overpass usage guidance](https://dev.overpass-api.de/overpass-doc/en/preface/commons.html), [BRouter](https://github.com/abrensch/brouter).

Implementation: `nearby-service.mjs`, `public/nearby-core.mjs`, `public/nearby-ui.mjs`; active UI wiring is in `ui-reference/live-adapter.js`, not the legacy `public/final.js`. Run `node --test --test-isolation=none nearby.test.mjs`, then `npm run build` before deploying the prebuilt web assets. This web update does not rebuild the installed Android package.

For browser QA, `node qa/nearby/server.mjs` serves the real app on loopback port 4185 with a clearly labeled fixed Seoul Forest location and deny/restore controls. It never requests device location. Search and routing still call the real providers. The QA directory is excluded from the production Docker image; microphone and speech behavior remain the normal app behavior.
