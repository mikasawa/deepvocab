# Sound

## Sidechain Ducking

Music automatically gets quieter while someone is talking, then comes back.

- **Code:** Use continuous envelope-following sidechain ducking across music and ambience buses with short lookahead and master headroom limiting so dialogue always cuts cleanly.
- **Prompt:** Visualize studio sidechain ducking with a vocal envelope cleanly carving real-time gain reduction into a music waveform.
- **Right:** Dialogue keys a 3–6 dB duck on music and ambience, ~20 ms attack, 300–600 ms release, so speech sits on top and the score breathes back between lines.
- **Avoid:** Duck too hard or snap back too fast and the music will awkwardly pump on every syllable. Keep the dip gentle and let the release bridge the little pauses between words.
- **Page:** https://mikasawa.github.io/deepvocab/t/sidechain-ducking/

## Audio Occlusion

Sounds behind a wall get muffled and boomy, not just quieter.

- **Code:** Model continuous partial audio occlusion with edge diffraction around obstacles, smooth distance-scaled low-pass filtering, and attenuated reverb reflections.
- **Prompt:** Illustrate architectural audio occlusion where bright sound waves hit a concrete wall and emerge low-passed and muted.
- **Right:** Low-pass cutoff slides from 20 kHz to ~800 Hz with wall thickness, plus a modest gain trim, smoothed over 50–150 ms as the listener moves.
- **Avoid:** Don’t flip the filter on a single raycast hit — thin props and doorframes will make it flicker on and off. Cast a few rays (or add a small deadzone) and don’t muffle sounds so hard that players lose useful gameplay cues.
- **Page:** https://mikasawa.github.io/deepvocab/t/audio-occlusion/

## Worldizing

Making a clean recording sound as if it is really playing inside the scene, from that radio, in that room.

- **Code:** Apply worldizing to in-scene music: band-limit it to the device that plays it, convolve it with the impulse response of that room, set direct sound against reflections by distance, and crossfade to the clean mix when it becomes score.
- **Right:** First the speaker, then the room, then the distance. With eyes shut you can say what is playing and how big the place is.
- **Avoid:** Reverb alone is not worldizing. Skip the speaker stage and you get a studio track in a cave. It is also a different job from audio occlusion, which is about a wall in the way.
- **Page:** https://mikasawa.github.io/deepvocab/t/worldizing/
