# Motion and character animation

## Spring-Damper Physics

Moving things as if they’re on a real spring instead of a fixed countdown timer.

- **Code:** Drive motion with spring-damper physics (response 0.3–0.5s, ζ 0.75–1.0) seeded by live velocity instead of fixed duration timers.
- **Prompt:** Animate UI surfaces with spring-damper physics showing organic acceleration, clean deceleration, and zero mechanical ease stops.
- **Right:** A snappy spring (ζ ≈ 0.9, response 0.35 s) that picks up your finger’s exact release speed.
- **Avoid:** Bouncy springs on everyday menus and toasts quickly feel toy-like; save visible bounce for things you actually grab and flick.
- **Page:** https://mikasawa.github.io/deepvocab/t/spring-damper/

## Interruptible Transitions

Animations you can catch, reverse, or redirect mid-flight without them jumping or freezing.

- **Code:** Make UI transitions use interruptible motion with velocity-preserving spring physics instead of fixed non-interruptible timers.
- **Prompt:** Show tactile UI panels in fluid interruptible motion with responsive spring posture and clean directional continuity.
- **Right:** Every tap redirects the spring from its live position and speed, so rapid toggling feels silky.
- **Avoid:** Plain CSS transitions can reverse position, but they drop your speed, and @keyframes restart from scratch — use a spring or WAAPI with velocity tracking.
- **Page:** https://mikasawa.github.io/deepvocab/t/interruptible-transitions/

## Hysteresis

Using one threshold to turn something on and a slightly different one to turn it off so it never flickers.

- **Code:** Stabilize threshold states with hysteresis: split enter/exit thresholds beyond input noise plus 120 ms hover-intent and 300 ms grace.
- **Prompt:** Demonstrate rock-steady UI transitions governed by hysteresis, staying calm across boundary jitter with zero nervous flicker.
- **Right:** Shrinks past 120 px, expands back below 40 px; menus get a 300 ms grace window and a safe triangle for the cursor.
- **Avoid:** Make the gap too wide and the UI starts feeling sticky or stubborn — size it just big enough to swallow real jitter.
- **Page:** https://mikasawa.github.io/deepvocab/t/hysteresis/

## Twinning

Both arms, or several things at once, making the same move at the same moment, which looks mechanical.

- **Code:** Remove twinning: no two limbs or elements may share the same pose, start frame and stop frame unless the symmetry is deliberate; pick a leader and offset the rest by a few frames.
- **Prompt:** Pose the figure without twinning: the two arms at different heights and angles, weight on one leg, shoulders and hips tilted in opposite directions, head turned slightly to one side.
- **Right:** One arm leads. The other starts and stops a few frames later and ends in a different pose.
- **Avoid:** Symmetry is right when force or ceremony is the point: two fists hitting a desk, a salute, a choir. Too much delay and the second arm looks forgotten.
- **Page:** https://mikasawa.github.io/deepvocab/t/twinning/

## Moving Hold

When a character stops, it keeps moving a very little, because a frozen figure looks dead at once.

- **Code:** Give every held pose a moving hold: overshoot slightly, settle, then keep a barely visible drift with breathing, blinks and small eye shifts, with no identical frames and no floaty sway.
- **Prompt:** Animate the still character with a moving hold: it reaches the pose, settles, then breathes, blinks and shifts its eyes very slightly while the pose stays clear and the camera stays fixed.
- **Right:** A small overshoot, a settle, then a drift of about a pixel with breathing and living eyes.
- **Avoid:** It is for people and creatures. Panels and buttons should come to a full rest. A sudden dead freeze is also a good joke when you mean it.
- **Page:** https://mikasawa.github.io/deepvocab/t/moving-hold/
