# Fight fixes from the Dec 23 audits

Built from the four audits in this folder and the README (Muse playtest, Muse simulation audit, Grok's 20 areas, Claude's audit). The game page now builds `fight/core.mjs` into itself, so the game and `/api/fish-test` run the same fight code.

## What changed and why

1. **Slack line:** a tired small fish on a tight line no longer counts as slack. Slack now means less than 15% of the fish's pull or 1.1 kg, whichever is lower. Small fish were shaking off for no reason (Claude bug 1, Grok 4, Muse 8).
2. **Small fish still have a risk:** cranking through a head shake on a fish under 3 kg can shake the hook. The fight text says "Head shake! Ease off the crank".
3. **Lava:** high drag no longer cuts fish off. A fish reaches the ledge when it's taking line or pulling against slack, near the cliff and deep. Turning its head (tilt or swipe) stops it, and braid cuts faster than mono (Claude bug 2).
4. **Pumping:** a full pump needs about 1.4 s since the last one, like a real lift and wind, and a pump against a running fish gains a quarter (Claude bug 3).
5. **Surges:** the pull above the drag is capped at 1.1 times the drag, or 3 times while you crank against a run. A big ulua runs line off the reel instead of snapping it in a second. Cranking into a run is now what snaps line (Claude, "big fish should spool you").
6. **Manō:** sharks come to a tired fish near the surface, on fish over 8 kg, at a third of the old rate, and give you 20 s instead of 15 (all three fight audits).
7. **Reels:** the Spinner 8000 takes up 1.15 m a crank (was 1.3) and the conventional 1.05 m (was 1.6). Reels now have winding power: a pulling fish slows the stock reel most and the conventional least (Claude, real tackle).
8. **Line:** braid shock 1.15 to 1.0, so 80 lb braid isn't worse than the free mono. 100 lb mono spool 0.85 to 0.95 (Claude).
9. **Akule** can reach their 2 lb trophy (top weight 1.0 kg). **Tutorial hints** are saved, so they don't come back after changing spots.
10. **Page:** title and description, robots.txt, sitemap.xml, a 404 page, "KDU" next to the balance, "bank your KDU" instead of "cash out", and the first hint says pull back and flick.

11. **Title screen and panels:** a line under the title says it's a free game with no download, long panels show a fade at the bottom when there's more to scroll, the Center button is solid instead of see-through, and undiscovered fish in the catch log are lighter.

12. **Unlocks (Jessie's call, Dec 23):** the next spot opens with a 30 lb ulua at Ka Lae and Laupāhoehoe, an 8 lb uhu at ʻŌpihikao, a 7 lb moi at Hilo Bay and a 10 lb kala at Kawaihae (Makuʻu stays at a 25 lb ʻōmilu). The trophy-weight fish at each spot is still the prized fish worth 500 KDU. The open-all switch in Settings shows and works only with `?test=1` in the address.

Not changed: kala and mū trophy weights, and the footer credit and contact, wait on Jessie. No fish jumps: none of these shore species are real jumpers, so the jump code stays unused.

## Before and after, 1,000 fights each, seed 20261223

| Setup | Style | Landed | Snapped | Lava | Hook off | Spooled | Manō | Seconds | KDU a fight |
|---|---|---|---|---|---|---|---|---|---|
| stock ulua | smart | 64% → 70% | 18% → 18% | 0% → 0% | 0% → 0% | 1% → 4% | 17% → 7% | 53.9 → 67.2 | 10 → 14.2 |
| stock ulua | cranker | 59% → 68% | 20% → 14% | 0% → 3% | 0% → 3% | 0% → 0% | 21% → 12% | 58 → 76.5 | 8.8 → 13.2 |
| stock ulua | gentle | 41% → 47% | 11% → 0% | 0% → 0% | 0% → 0% | 23% → 42% | 25% → 10% | 76.1 → 91.7 | 3.9 → 5.6 |
| stock ulua | heavy | 71% → 68% | 16% → 19% | 0% → 5% | 0% → 3% | 0% → 0% | 14% → 5% | 46.2 → 47.6 | 12.7 → 13.2 |
| top ulua | smart | 84% → 94% | 0% → 0% | 6% → 0% | 0% → 0% | 0% → 0% | 9% → 5% | 43.5 → 58.5 | 30.8 → 37.4 |
| top ulua | cranker | 72% → 93% | 0% → 0% | 22% → 0% | 0% → 3% | 0% → 0% | 6% → 4% | 36.1 → 56 | 37.4 → 55.2 |
| top ulua | gentle | 61% → 77% | 0% → 0% | 0% → 0% | 0% → 0% | 5% → 6% | 35% → 15% | 75.2 → 110.3 | 9.5 → 14.5 |
| top ulua | heavy | 57% → 98% | 0% → 0% | 42% → 0% | 0% → 2% | 0% → 0% | 1% → 1% | 23.7 → 33.1 | 55.5 → 59.9 |
| mid any | smart | 84% → 95% | 0% → 1% | 0% → 0% | 7% → 0% | 1% → 1% | 8% → 3% | 41.2 → 47.3 | 11 → 12.6 |
| mid any | cranker | 77% → 88% | 1% → 1% | 0% → 0% | 14% → 7% | 0% → 0% | 8% → 4% | 39.9 → 47 | 11.6 → 15.1 |
| mid any | gentle | 62% → 83% | 0% → 0% | 0% → 0% | 15% → 0% | 15% → 12% | 8% → 5% | 55 → 74.9 | 5.2 → 7.4 |
| mid any | heavy | 88% → 92% | 2% → 1% | 4% → 1% | 0% → 5% | 0% → 0% | 6% → 2% | 29.5 → 31.5 | 16.1 → 15.7 |
| braid80 ulua | smart | 60% → 72% | 26% → 21% | 0% → 1% | 0% → 0% | 0% → 0% | 14% → 7% | 46 → 64.5 | 9.2 → 13.6 |
| braid80 ulua | cranker | 60% → 62% | 26% → 24% | 0% → 3% | 0% → 2% | 0% → 0% | 15% → 9% | 49.1 → 56.5 | 8.7 → 10.4 |
| braid80 ulua | gentle | 41% → 51% | 25% → 0% | 0% → 1% | 0% → 0% | 2% → 30% | 33% → 16% | 76.6 → 123 | 3.6 → 5.8 |
| braid80 ulua | heavy | 65% → 70% | 29% → 23% | 0% → 3% | 0% → 2% | 0% → 0% | 6% → 3% | 33.7 → 38.6 | 11 → 12.1 |
| makuu live | smart | 63% → 70% | 16% → 17% | 0% → 0% | 0% → 0% | 1% → 3% | 20% → 9% | 55.8 → 70.7 | 17.2 → 24.4 |
| makuu live | cranker | 62% → 70% | 15% → 17% | 0% → 2% | 0% → 4% | 0% → 0% | 23% → 8% | 60.8 → 66.3 | 18.7 → 22 |
| makuu live | gentle | 46% → 59% | 10% → 0% | 0% → 0% | 0% → 0% | 18% → 29% | 26% → 11% | 81.7 → 101.5 | 3.7 → 5.9 |
| makuu live | heavy | 72% → 70% | 17% → 20% | 0% → 4% | 0% → 2% | 0% → 0% | 10% → 4% | 44.6 → 43.3 | 22.2 → 26.1 |
| kailua day | smart | 77% → 94% | 3% → 3% | 2% → 0% | 13% → 1% | 0% → 1% | 5% → 2% | 34.3 → 38.4 | 7 → 8.5 |
| kailua day | cranker | 69% → 83% | 3% → 3% | 2% → 1% | 21% → 11% | 0% → 0% | 5% → 2% | 34.6 → 38.5 | 6.5 → 11.4 |
| kailua day | gentle | 56% → 87% | 3% → 0% | 0% → 0% | 27% → 1% | 5% → 8% | 9% → 5% | 51.1 → 66.1 | 4.2 → 4.7 |
| kailua day | heavy | 85% → 88% | 5% → 4% | 8% → 0% | 0% → 7% | 0% → 0% | 2% → 1% | 24.2 → 25.4 | 8.5 → 10.9 |
| live ulua spin8 | smart | 52% → 65% | 20% → 17% | 0% → 0% | 0% → 0% | 1% → 3% | 27% → 15% | 61.7 → 87.4 | 12.1 → 19.9 |
| live ulua stock | smart | 40% → 60% | 31% → 24% | 0% → 1% | 0% → 0% | 2% → 4% | 27% → 11% | 58.2 → 76.5 | 8.2 → 15.9 |

Setups: stock ulua is `fish=ulua`; top ulua is `rod=bigame&reel=conv&line=braid130`; mid any is `rod=ulua&reel=spin8&line=mono100`; braid80 ulua is `fish=ulua&line=braid80`; makuu live is `spot=makuu&bait=live`; kailua day is `spot=kailua&tod=day`; the last two rows are `fish=ulua&bait=live` with and without the Spinner 8000. Hook off adds hooks pulled on slack and hooks shaken on a head shake.

Fights run longer now (about 67 s on stock ulua, from 54 s), because big fish take line instead of snapping at once.
