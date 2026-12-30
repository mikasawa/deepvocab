# Games: feel, spaces and rules

## Modular Assets

Level pieces built to one shared grid so they snap together like LEGO.

- **Code:** Use global modular assets on a shared snap grid with corner, trim, and variant-breaker pieces so worlds assemble seamlessly.
- **Prompt:** Build the environment from global modular assets: repeating architectural pieces snapped to one grid with subtle variation and zero visible seams.
- **Right:** Snap-perfect kits with hidden seams and variants.
- **Avoid:** Too few breaker pieces make the grid rhythm obvious within a single corridor.
- **Page:** https://mikasawa.github.io/deepvocab/t/modular-assets/

## Hitstop

The game freezes for a few frames when a hit lands, so the blow feels heavy.

- **Code:** Add 4-frame hitstop (65 ms impact freeze on attacker and target) while keeping sparks and damped camera trauma live.
- **Prompt:** Freeze the impact keyframe with a sharp hitstop pose, contact flash, kinetic shockwave ring, and flying collision sparks.
- **Right:** The pose holds under load, then releases.
- **Avoid:** Repeated overlap events can restart the freeze indefinitely.
- **Page:** https://mikasawa.github.io/deepvocab/t/hitstop/

## Coyote Time

Lets you still jump for a split second after running off a ledge.

- **Code:** Add 100 ms coyote time after leaving ledges paired with a 100 ms jump input buffer before landing.
- **Prompt:** Capture a mid-air coyote time leap just past a ledge edge with a crisp launch dust puff behind the heel.
- **Right:** The last stride still counts.
- **Avoid:** Starting the timer on deliberate takeoff grants an accidental double jump.
- **Page:** https://mikasawa.github.io/deepvocab/t/coyote-time/

## Compression and Release

Lead people through somewhere low and dim just before a big space, and the big space feels enormous.

- **Code:** Use compression and release before the main space: a low, narrow, dim passage that hides it, then open height, width and light at one threshold, without enlarging the main space.
- **Prompt:** Show compression and release: a low, dark, narrow passage in the foreground framing one bright opening into a tall, wide, sunlit space with a tiny figure for scale.
- **Right:** The hall stays the same size. A low, narrow, dim passage in front of it does the work.
- **Avoid:** Every big room cannot be a reveal; leave a quiet stretch between them. In a combat game the open side may be the frightening one, and a passage that is too long or too tight only annoys.
- **Page:** https://mikasawa.github.io/deepvocab/t/compression-and-release/

## Weenie

A landmark you can see from far away that pulls people toward it and tells them where they are.

- **Code:** Guide people with a level-design weenie instead of markers: one contrasting landmark visible from the entrance and from each junction, briefly hidden and revealed closer on the way, with the next one in view on arrival.
- **Prompt:** Compose the place around a level-design weenie: one tall contrasting landmark rising clear above everything at the end of the main path, with the surroundings kept low and plain.
- **Right:** One tower stands clear of the roofs. At each junction people look up and know which way to turn.
- **Avoid:** Two landmarks of equal pull cancel each other out. A landmark also only gets people there: the place itself still has to be worth the walk. Say “level-design weenie”, because the bare word has other meanings.
- **Page:** https://mikasawa.github.io/deepvocab/t/weenie/

## Softlock

Everything still runs and responds, but the goal can no longer be reached.

- **Code:** Audit this flow for every softlock: list each reachable state from which the goal can no longer be reached, name the move that causes it, and give each one a way out.
- **Right:** Reachable states minus states that can still finish comes out empty: each dead end has a way back.
- **Avoid:** A dead end the player chose and understands is a loss, and a loss is fine if it is announced. Some game communities also say “soft lock” for loose aim targeting, so define the word when you use it.
- **Page:** https://mikasawa.github.io/deepvocab/t/softlock/

## Shuffle Bag

Random picks that are not put back until the bag is empty, so luck feels fair.

- **Code:** Use a shuffle bag instead of independent random picks: draw without replacement, refill when empty, and state the longest possible wait for any item. If two of the same in a row would be noticed, as with sounds, also block a repeat across the refill.
- **Right:** Draw without putting back, refill when empty, and you can state the longest wait as a number.
- **Avoid:** A small bag can be counted: near the end the player knows what is left. Use a bigger bag if that matters, and real independent draws for dice, lotteries and anything with money in it.
- **Page:** https://mikasawa.github.io/deepvocab/t/shuffle-bag/
