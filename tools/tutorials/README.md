# How to play videos

Ten 9:16 tutorials for the shore fishing game, on their own page, fishhawaii.space/how-to-play (how-to-play/video/<id>.mp4, 720 x 1280 phone copies, with a poster frame each). The game only links to it from Settings, so nothing here loads with the game.

Made Dec 24 2026 on the claude-cartoon engine (ozone503-maker/claude-cartoon): its engine/align.py times the captions to the voice, its engine/build.py sound effects (whoosh, ding, pop) make the mix, and Ipo and Dinny come from its art/ipo and art/dinny. The crew cards are art/fishermen. The pictures on the phone are real game screens.

- scripts.json: what each host says (text is the caption, tts is the respelled text the voice read).
- spec-NN.json: host, title, which game screen shows from which word, kickers, Ipo's faces, Dinny's pop-in.
- tpl.html: the page each video is drawn from. build.py fills it, render.mjs draws it frame by frame at 30 fps and encodes 1080 x 1920.
- Voices: Speko, same voices as the game (Dave onyx, Skippy cedar, Ryan echo on gpt-4o-mini-tts with Pidgin directions; Ipo's Flow clone and Rich's Kyle on Cartesia).

To remake one: put the voice at voice/<id>.wav and the game screens in shots/, then `python3 build.py spec-NN.json` and `node render.mjs out/<id> out/<id>.mp4`. Paths inside build.py point at the build machine's folders.

Fonts: Saira Condensed and Noto Serif Display (SIL Open Font License).
