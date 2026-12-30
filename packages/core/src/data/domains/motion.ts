/**
 * Motion — live spring, interruption, hysteresis and character animation labs.
 * Canonical English base data; translations live in `src/i18n/locales/*`.
 */
import type { DomainDefinition } from '../../types/vocab';

export const MOTION_DOMAIN: DomainDefinition = {
  id: 'motion',
  name: 'Motion & Interaction Physics',
  shortName: 'Motion',
  tagline:
    'Replace “make it smoother” with springs, velocity and thresholds that actually feel right.',
  accentToken: '--accent-motion',
  categories: [
    {
      id: 'physics-curves',
      domainId: 'motion',
      name: 'Physics & Curves',
      description:
        'Springs, damping, easing and momentum — the math that makes movement feel physical.',
      order: 1,
    },
    {
      id: 'interruptibility-input',
      domainId: 'motion',
      name: 'Interruptibility & Input',
      description:
        'Motion that yields to the hand: retargeting, thresholds, gestures and boundaries.',
      order: 2,
    },
    {
      id: 'character-animation',
      domainId: 'motion',
      name: 'Character Animation',
      description:
        'What keeps a figure alive: how its parts share the work, and what it does when it stops.',
      order: 3,
    },
  ],
  terms: [
    {
      id: 'spring-damper',
      term: 'Spring-Damper Physics',
      aliases: ['Spring Animation', 'Mass-Spring-Damper', 'Stiffness / Damping / Mass'],
      domainId: 'motion',
      categoryId: 'physics-curves',
      level: 'core',
      summary: 'Moving things as if they’re on a real spring instead of a fixed countdown timer.',
      explanation:
        'Flick a door-stopper spring and watch it wobble, then calm down — nobody told it to finish in 300 ms. Spring animation works the exact same way: you tune how snappy it is (stiffness), how bouncy (damping), and how heavy (mass), and it stops when the physics naturally settles. Because there’s no rigid timer, it effortlessly catches your finger’s speed or changes direction mid-flight. Most designers dial in response (~0.3–0.5 s) and damping ratio (0.7–1.0).',
      naiveVsCraft: {
        naive:
          'A draggable sheet using transition: 300ms ease-in-out — your swipe speed gets thrown away and it starts over from zero.',
        craft:
          'A snappy spring (ζ ≈ 0.9, response 0.35 s) that picks up your finger’s exact release speed.',
      },
      insteadOf: ['UI feels robotic', 'the animation feels fake', 'make it feel more natural'],
      promptFragment:
        'Drive motion with spring-damper physics (response 0.3–0.5s, ζ 0.75–1.0) seeded by live velocity instead of fixed duration timers.',
      imagePrompt:
        'Animate UI surfaces with spring-damper physics showing organic acceleration, clean deceleration, and zero mechanical ease stops.',
      triggerHighlight: 'spring-damper physics',
      pitfall:
        'Bouncy springs on everyday menus and toasts quickly feel toy-like; save visible bounce for things you actually grab and flick.',
      relatedIds: ['interruptible-transitions', 'hysteresis', 'hitstop', 'coyote-time'],
      specimenId: 'spring-damper',
      tags: ['springs', 'physics', 'easing'],
    },
    {
      id: 'interruptible-transitions',
      term: 'Interruptible Transitions',
      aliases: ['Interruptible Animation', 'Retargetable Motion', 'Mid-Flight Retargeting'],
      domainId: 'motion',
      categoryId: 'interruptibility-input',
      level: 'core',
      summary:
        'Animations you can catch, reverse, or redirect mid-flight without them jumping or freezing.',
      explanation:
        'Ever start closing a drawer, change your mind halfway, and tap it again — only to watch it glitch or ignore you? A real drawer in your hand just reverses smoothly from wherever it is. Fixed-timer animations lock you out or snap back to zero. Interruptible motion reads the element’s exact spot and speed right now and smoothly steers it toward the new target, usually with a spring.',
      naiveVsCraft: {
        naive:
          'Menu ignores taps during its 300 ms open animation, and fast double-tapping makes it jump.',
        craft:
          'Every tap redirects the spring from its live position and speed, so rapid toggling feels silky.',
      },
      insteadOf: [
        'the animation glitches if I click fast',
        'UI feels unresponsive during animations',
        'animation jumps',
      ],
      promptFragment:
        'Make UI transitions use interruptible motion with velocity-preserving spring physics instead of fixed non-interruptible timers.',
      imagePrompt:
        'Show tactile UI panels in fluid interruptible motion with responsive spring posture and clean directional continuity.',
      triggerHighlight: 'interruptible motion',
      pitfall:
        'Plain CSS transitions can reverse position, but they drop your speed, and @keyframes restart from scratch — use a spring or WAAPI with velocity tracking.',
      relatedIds: ['spring-damper', 'hysteresis', 'fitts-law'],
      specimenId: 'interruptible-motion',
      tags: ['interruptibility', 'springs', 'responsiveness'],
    },
    {
      id: 'hysteresis',
      term: 'Hysteresis',
      aliases: ['Schmitt Trigger', 'Dual-Threshold', 'Anti-Flicker'],
      domainId: 'motion',
      categoryId: 'interruptibility-input',
      level: 'intermediate',
      summary:
        'Using one threshold to turn something on and a slightly different one to turn it off so it never flickers.',
      explanation:
        'Your home thermostat set to 20 °C doesn’t click the heater on and off every second — it kicks on at 19.5° and shuts off at 20.5°. That gap is hysteresis. In UI, if a sticky header shrinks and grows at the exact same scroll pixel (say 80 px), scrolling near that line makes it spasm. Giving “on” and “off” two separate thresholds (plus tiny time buffers on hover) keeps everything rock solid.',
      naiveVsCraft: {
        naive:
          'Header shrinks at scrollY > 80 and expands at < 80 — hovering around 80 px makes it jitter nonstop.',
        craft:
          'Shrinks past 120 px, expands back below 40 px; menus get a 300 ms grace window and a safe triangle for the cursor.',
      },
      insteadOf: [
        'hover flickers',
        'the header keeps jumping',
        'the submenu closes when I move to it',
      ],
      promptFragment:
        'Stabilize threshold states with hysteresis: split enter/exit thresholds beyond input noise plus 120 ms hover-intent and 300 ms grace.',
      imagePrompt:
        'Demonstrate rock-steady UI transitions governed by hysteresis, staying calm across boundary jitter with zero nervous flicker.',
      triggerHighlight: 'hysteresis',
      pitfall:
        'Make the gap too wide and the UI starts feeling sticky or stubborn — size it just big enough to swallow real jitter.',
      relatedIds: ['interruptible-transitions', 'coyote-time', 'spring-damper', 'audio-occlusion'],
      specimenId: 'hysteresis-schmitt',
      tags: ['thresholds', 'input', 'stability'],
    },
    {
      id: 'twinning',
      term: 'Twinning',
      aliases: ['Twins', 'Mirrored Posing'],
      domainId: 'motion',
      categoryId: 'character-animation',
      level: 'intermediate',
      summary:
        'Both arms, or several things at once, making the same move at the same moment, which looks mechanical.',
      explanation:
        'Raise both arms in joy and film it. One gets there first, one goes a little higher, the head tips to one side. Mirror one arm onto the other in code and the joy turns into a machine opening. Animators call the fault twinning, and it lives in pose as well as in timing. Pick the side that leads, start the other a few frames later, and let it finish in a slightly different shape. Three frames at 24 per second is plenty.',
      naiveVsCraft: {
        naive:
          'The left arm is the right arm with the sign flipped: same start, same stop, same angles.',
        craft:
          'One arm leads. The other starts and stops a few frames later and ends in a different pose.',
      },
      insteadOf: [
        'the character moves like a robot',
        'the character is stiff',
        'everything moves at once',
        'it looks like a mannequin',
      ],
      promptFragment:
        'Remove twinning: no two limbs or elements may share the same pose, start frame and stop frame unless the symmetry is deliberate; pick a leader and offset the rest by a few frames.',
      imagePrompt:
        'Pose the figure without twinning: the two arms at different heights and angles, weight on one leg, shoulders and hips tilted in opposite directions, head turned slightly to one side.',
      triggerHighlight: 'twinning',
      pitfall:
        'Symmetry is right when force or ceremony is the point: two fists hitting a desk, a salute, a choir. Too much delay and the second arm looks forgotten.',
      relatedIds: ['moving-hold', 'spring-damper', 'interruptible-transitions'],
      specimenId: 'twinning-timing',
      tags: ['animation', 'timing', 'posing'],
    },
    {
      id: 'moving-hold',
      term: 'Moving Hold',
      aliases: ['Living Hold', 'Drifting Hold'],
      domainId: 'motion',
      categoryId: 'character-animation',
      level: 'intermediate',
      summary:
        'When a character stops, it keeps moving a very little, because a frozen figure looks dead at once.',
      explanation:
        'A photograph of a cat and a cat sitting still are easy to tell apart. The real one breathes, blinks, and its ears are never quite finished. When a coded character reaches its pose the curve goes flat and it becomes a photograph. A moving hold lands a touch past the pose, settles back, then keeps a drift you would struggle to point at, with blinks and small shifts of the eyes. There are two ways to miss: nothing moves and it is a statue, or too much moves and it is under water.',
      naiveVsCraft: {
        naive: 'The pose curve ends at zero speed, and for two seconds every frame is identical.',
        craft:
          'A small overshoot, a settle, then a drift of about a pixel with breathing and living eyes.',
      },
      insteadOf: [
        'it looks dead when it stops',
        'the character freezes between moves',
        'it floats around as if it were underwater',
        'the idle looks like a paused video',
      ],
      promptFragment:
        'Give every held pose a moving hold: overshoot slightly, settle, then keep a barely visible drift with breathing, blinks and small eye shifts, with no identical frames and no floaty sway.',
      imagePrompt:
        'Animate the still character with a moving hold: it reaches the pose, settles, then breathes, blinks and shifts its eyes very slightly while the pose stays clear and the camera stays fixed.',
      triggerHighlight: 'moving hold',
      pitfall:
        'It is for people and creatures. Panels and buttons should come to a full rest. A sudden dead freeze is also a good joke when you mean it.',
      relatedIds: ['twinning', 'spring-damper', 'hitstop'],
      specimenId: 'moving-hold',
      tags: ['animation', 'idle', 'acting'],
    },
  ],
};
