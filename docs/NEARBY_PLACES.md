# Personality-based nearby places and cycling routes

The camera/ride screen has a **Nearby ideas / 근처 제안 / 附近建议** button. Open it, read the location disclosure and choose **Find nearby places**. GPS permission alone does not opt into this search. The interface supports English, Korean and Chinese; invitations use the currently selected speech language and existing character voice.

| Character | Preferred real place categories |
| --- | --- |
| Mori / 모리 (`lumi`, curious) | Museums, galleries, sights, history, public art, viewpoints |
| Lulu / 루루 (`mori`, relaxed) | Parks, gardens, nature reserves, viewpoints |
| Popo / 포포 (`bori`, foodie) | Cafés, bakeries, restaurants, ice cream, food courts |

`POST /api/places/nearby` queries named OpenStreetMap places through Overpass. Each search requires a GPS fix no older than 30 seconds and accuracy no worse than 60 m. The server sends the provider a roughly 200 m grid location, searches a 2.3 km radius to cover the grid edge, then filters to a true 2 km straight-line radius. Category preference and proximity determine the first five candidates. Missing results stay empty; no fictional fallback places are inserted. Current opening, menus and reviews are not verified.

Each search gets an opaque, short-lived server reference. Qwen receives only candidates resolved from that reference for the matching character, with names marked as untrusted data. Exact rider coordinates are not included in the chat prompt. Automatic invitations use the verified place name and distance, wait for a quiet conversation, do not repeat the same place in the session, and have a three-minute minimum gap. Search refreshes after at least five minutes and 400 m of movement. Pause suggestions, change characters, leave the ride or lose a fresh GPS fix to suspend activity.

`POST /api/places/route` accepts only a server-issued search reference and a returned candidate ID. It sends the current start and selected destination to BRouter's `trekking` cycling profile. The returned road geometry, length and estimated duration are displayed in the app; **Show route on map** draws a purple dashed line separately from the recorded journey. It does not provide turn-by-turn instructions, guaranteed access, live traffic or a guaranteed ride time. Some sections may require pushing the bicycle. Errors show a retry and external BRouter option, never a straight line presented as a road route.

## Data and operating limits

- Precise location reaches this server for distance filtering and route planning after the explicit search action. The full recorded trail is not sent. Search coordinates expire after 30 minutes in a bounded, in-memory cache, with background cleanup within another minute; they are not written to application logs or the journey database by this feature.
- Default endpoints: `https://overpass-api.de/api/interpreter` and `https://brouter.de/brouter`. Operator environment variables `OVERPASS_URL` and `BROUTER_URL` can select a compatible provider or owned instance. No new user API key is required for this low-volume research demo.
- Overpass areas are cached/coalesced for 30 minutes. This deployment caps external search at 80/day, route requests at 100/day and concurrent external requests at two. These are application safeguards, not provider quotas or a service guarantee. A busy or unavailable service produces an explicit error. Use provisioned or owned services before a larger study.
- Attribution: [OpenStreetMap contributors, ODbL](https://www.openstreetmap.org/copyright), [Overpass usage guidance](https://dev.overpass-api.de/overpass-doc/en/preface/commons.html), [BRouter](https://github.com/abrensch/brouter).

Implementation: `nearby-service.mjs`, `public/nearby-core.mjs`, `public/nearby-ui.mjs`; active UI wiring is in `ui-reference/live-adapter.js`, not the legacy `public/final.js`. Run `node --test --test-isolation=none nearby.test.mjs`, then `npm run build` before deploying the prebuilt web assets. This web update does not rebuild the installed Android package.
