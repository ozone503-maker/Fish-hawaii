# Fish Hawaii Audits

Collect audits from bots and humans here. Each auditor adds their own section (or a new file in this folder). We will compile a master list later.

---

## Grok fight audit — 23 Dec 2026

Source: 100-fight runs on the live `https://fishhawaii.space/api/fish-test` endpoint (stock / mid / top gear, all styles, multiple spots) plus the Muse playtest notes already in the main README.

Goal: make this the best fishing game ever made.

### Fight feel & balance

1. **Braid on lava is currently a liability**  
   Stock + braid80 on pure ulua: 40% land / 40% snap / 20% manō. Peak strain ~86%. Mono feels safer.  
   Fix: increase lava-cut chance on braid relative to mono, or give braid a small abrasion resistance bonus that is still realistic for Ka Lae lava. Target: braid should be high-reward / high-risk, not pure downside.

2. **Gentle style is almost unplayable on big fish**  
   Pure ulua: 36% land, high spool + manō. Light drag + only-crank-on-rest is too punishing.  
   Fix: raise the drag floor slightly, improve rest detection, or add a short "patience window" so gentle play still wins more often than pure cranker. Good player should clearly beat bad player.

3. **Manō rate scales too hard with fight length**  
   Long fights (gentle or big ulua) hit 20–30% manō. Feels random rather than earned.  
   Fix: make manō chance grow with peak strain and line-out distance more than pure time. Cap or add a visible "shark nearby" tell so the player can react.

4. **Hook-pulls on slack feel too frequent and unexplained**  
   Especially on stock gear and Kailua. Players need a clear "slack = danger" cue.  
   Fix: stronger visual/audio warning when line goes slack, plus a short grace period before the hook can pull. Tutorial must mention it once.

5. **Trophy and prized fish still feel rare enough, but mid-gear upgrades need clearer payoff**  
   Top gear (bigame + conv + braid130) delivers 86% land and 26 lb average on ulua — excellent. Mid gear is good but the KDU cost vs reward curve should be tuned so every upgrade is obviously worth it.  
   Action: publish a small gear comparison table (land %, avg lb, KDU/fight) in the shop UI.

### Controls & tutorial

6. **Tutorial still conflicts and reappears**  
   README note: pull-back-and-flick vs hold-to-cast. Tutorial reappeared after a successful cast.  
   Fix: one clear sentence ("Tap to cast. Pull up to set the hook. Crank the reel with your thumb."). Never re-show after first successful land.

7. **Bite indicator is missing or too subtle**  
   Playtest: cast-to-reward loop did not prove itself; no bite appeared in the window.  
   Fix: strong, unmistakable bite cue (screen flash + vibration + sound) the moment the fish takes. Then clear next action ("Set the hook!").

8. **Pump and steer need better feedback**  
   Phone pull = pump, tilt/swipe = steer head. Currently low visibility.  
   Fix: rod-bend animation that matches strain, and a clear "head turned" success flash when steering works.

### Progression & spots

9. **Locked spots feel like a wall**  
   Five of six spots locked at start, no thumbnails, dense text.  
   Fix: show locked-spot thumbnails + the prized fish that unlocks them. Unlock the second spot earlier (or after any trophy) so progression feels like a promise.

10. **Testing switch must be removed before any public push**  
    README already flags it. Settings still has a switch that opens all spots.  
    Action: delete it (or gate it behind a secret debug flag).

11. **Spot unlock order and prized weights need a quick balance pass**  
    Current: Ka Lae ulua 100 lb → ʻŌpihikao uhu 12 → Makuʻu ʻōmilu 25 …  
    Verify these feel like real accomplishments on each ground, not arbitrary gates.

### Presentation & polish (launch blockers from playtest)

12. **Hero image and title clipping**  
    Faces fill the desktop viewport, soft/pixelated; title clips on mobile.  
    Fix: higher-res hero, camera pulled back so ocean + rods show, title never clipped.

13. **One plain subheadline under the hero**  
    "A free browser fishing game set on Hawaiʻi Island. No download."  
    Keep "Let's Go Fishing" as the only button. First-time visitors currently have no idea what the game is.

14. **Wallet / cash-out confusion**  
    Catch log shows orange "cash out $0" with no explanation.  
    Fix: one sentence on what Kudoken is and whether it has real value, or remove cash-out language until the wallet link ships.

15. **Mobile clipping and empty states**  
    Bait labels cut off ("ʻōpelu macker…"), shop/settings panels cut at bottom with no scroll cue, catch-log empty state squeezed.  
    Fix: wrap labels, add scroll fades, widen empty states.

16. **Contrast and HUD labels**  
    Center button low contrast, undiscovered species silhouettes too dark, starting balance "100" unlabeled.  
    Fix: label it Kudoken, raise contrast on primary controls, lighten locked-species silhouettes slightly.

### Trust, SEO & meta

17. **SEO and basic meta**  
    Title is just "Fish Hawaii". No robots.txt, sitemap, or meta description.  
    Fix: title "Fish Hawaii: Free Hawaiʻi Island Fishing Game", meta description, robots.txt, sitemap.xml, branded 404.

18. **Trust basics**  
    No maker credit, contact, privacy, or terms.  
    Add a small footer: maker, contact email, privacy + terms links.

### Art & audio

19. **Intro video and angler model style clash**  
    Intro starts black, face morphs uncanny. Angler is blocky low-poly against photographic ocean.  
    Fix: regrade or replace intro; bring angler closer to the ocean art style (or accept the stylized look and push it further so it feels intentional).

20. **Cut scenes and fishermen voices**  
    New spot lines currently show as captions until voiced. Cut scenes exist but can be stronger.  
    Action: finish Pidgin voice lines for Ryan, Dave, Skippy, Ipo on every spot. Make the first cut scene (Ka Lae flyover) the emotional hook of the whole game.

---

## Other audits

(Add new sections below or create sibling files such as `muse.md`, `claude.md`, etc.)

- [Christmas Audit — Cliff Jumping (25 Dec 2026)](christmas-audit.md): 1,000-jump analysis of tricks, landing degrees, 5-judge scoring, and Kudoken. Includes recommended mechanisms and 20 solid improvement suggestions. Complements the notes already in `cliff/README.md`.
- [Claude audit, Wed night Dec 23 2026](wed%20night%20fish%20hawaii%20claude%20audit.md): the brief's tests, seven bugs (fixes tested for the first three), unlock and gear tables.
- Muse playtest notes (22 Dec 2026) are already in the main [README.md](../../README.md).
- [wed evening fish hawaii bot audit brief.md](../wed%20evening%20fish%20hawaii%20bot%20audit%20brief.md) is the original test brief.

Last updated: 25 Dec 2026