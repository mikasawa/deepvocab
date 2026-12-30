/**
 * Game Feel — live kinesthetics, impact, world-building, wayfinding and fairness levers.
 * Canonical English base data; translations live in `src/i18n/locales/*`.
 */
import type { DomainDefinition } from '../../types/vocab';

export const GAMEFEEL_DOMAIN: DomainDefinition = {
  id: 'gamefeel',
  name: 'Game Feel, Animation & World Craft',
  shortName: 'Game Feel',
  tagline: 'Time a jump, feel a hit, read a world.',
  accentToken: '--accent-gamefeel',
  categories: [
    {
      id: 'controls-kinesthetics',
      domainId: 'gamefeel',
      name: 'Controls & Movement',
      description: 'From a button press to the arc of a jump.',
      order: 1,
    },
    {
      id: 'impact-camera',
      domainId: 'gamefeel',
      name: 'Impact & Camera',
      description: 'Give contact weight and keep the path ahead visible.',
      order: 2,
    },
    {
      id: 'world-building-kits',
      domainId: 'gamefeel',
      name: 'World Building & Modular Kits',
      description: 'Block out, snap together and scatter a world that reads and scales.',
      order: 3,
    },
    {
      id: 'space-wayfinding',
      domainId: 'gamefeel',
      name: 'Space & Wayfinding',
      description: 'How a place feels to walk through, and how it shows the way without signs.',
      order: 4,
    },
    {
      id: 'rules-fairness',
      domainId: 'gamefeel',
      name: 'Rules & Fairness',
      description: 'Rules that never strand the player, and luck that feels fair.',
      order: 5,
    },
  ],
  terms: [
    {
      id: 'modular-assets',
      term: 'Modular Assets',
      aliases: ['Modular Kits', 'Snap Kits', 'Modular Level Design'],
      domainId: 'gamefeel',
      categoryId: 'world-building-kits',
      level: 'core',
      summary: 'Level pieces built to one shared grid so they snap together like LEGO.',
      explanation:
        'LEGO bricks all fit because they share the same stud spacing. Modular level art works the same way: walls, floors, doors and corners are all built to one grid (say 4 m), with pivots on grid corners, so a small kit of around 40 pieces can build whole districts with no gaps. Variant pieces and trims break up visible repetition.',
      naiveVsCraft: {
        naive: 'Bespoke meshes per room with visible gaps.',
        craft: 'Snap-perfect kits with hidden seams and variants.',
      },
      insteadOf: [
        'repetitive gray boxes',
        'impossible to iterate on levels',
        'building levels takes forever',
        'pieces do not line up',
        'everything looks copy-pasted',
      ],
      promptFragment:
        'Use global modular assets on a shared snap grid with corner, trim, and variant-breaker pieces so worlds assemble seamlessly.',
      imagePrompt:
        'Build the environment from global modular assets: repeating architectural pieces snapped to one grid with subtle variation and zero visible seams.',
      triggerHighlight: 'global modular assets',
      pitfall: 'Too few breaker pieces make the grid rhythm obvious within a single corridor.',
      relatedIds: ['bevel-edges', 'edge-wear', 'parallax-occlusion-mapping'],
      specimenId: 'modular-assets',
    },
    {
      id: 'hitstop',
      term: 'Hitstop',
      aliases: ['Hit pause', 'Hit freeze'],
      domainId: 'gamefeel',
      categoryId: 'impact-camera',
      level: 'core',
      summary: 'The game freezes for a few frames when a hit lands, so the blow feels heavy.',
      explanation:
        'Think of a baseball bat hitting the ball: there’s a tiny moment where everything seems to stop on impact. Fast attacks can pass through a target between two frames, so the eye never sees the contact. Hitstop holds both the attacker and the victim frozen for a few frames (around 3–10) before the reaction plays, giving the hit weight.',
      naiveVsCraft: {
        naive: 'The target flies away before contact reads.',
        craft: 'The pose holds under load, then releases.',
      },
      insteadOf: ['combat feels weightless', 'hits feel weak', 'hits go right through'],
      promptFragment:
        'Add 4-frame hitstop (65 ms impact freeze on attacker and target) while keeping sparks and damped camera trauma live.',
      imagePrompt:
        'Freeze the impact keyframe with a sharp hitstop pose, contact flash, kinetic shockwave ring, and flying collision sparks.',
      triggerHighlight: 'hitstop',
      pitfall: 'Repeated overlap events can restart the freeze indefinitely.',
      relatedIds: ['coyote-time', 'spring-damper', 'sidechain-ducking'],
      specimenId: 'hitstop-trauma',
    },
    {
      id: 'coyote-time',
      term: 'Coyote Time',
      aliases: ['Ledge grace period'],
      domainId: 'gamefeel',
      categoryId: 'controls-kinesthetics',
      level: 'core',
      summary: 'Lets you still jump for a split second after running off a ledge.',
      explanation:
        'Like Wile E. Coyote running off a cliff and hanging in the air before he falls, the player gets a few frames of grace after leaving a platform. People press jump a hair too late all the time; without coyote time the game feels like it ignored them. Start a short timer (about 0.1 s) when ground contact is lost and allow one ground jump during it.',
      naiveVsCraft: {
        naive: 'One tick late means falling.',
        craft: 'The last stride still counts.',
      },
      insteadOf: [
        'jumping feels unfair',
        'jumps feel unforgiving',
        'unresponsive near platform edges',
        'jump fails at the edge',
      ],
      promptFragment:
        'Add 100 ms coyote time after leaving ledges paired with a 100 ms jump input buffer before landing.',
      imagePrompt:
        'Capture a mid-air coyote time leap just past a ledge edge with a crisp launch dust puff behind the heel.',
      triggerHighlight: 'coyote time',
      pitfall: 'Starting the timer on deliberate takeoff grants an accidental double jump.',
      relatedIds: ['hysteresis', 'spring-damper', 'hitstop'],
      specimenId: 'coyote-buffer',
    },
    {
      id: 'compression-and-release',
      term: 'Compression and Release',
      aliases: ['Compress and Release', 'Spatial Compression', 'Prospect and Refuge Reveal'],
      domainId: 'gamefeel',
      categoryId: 'space-wayfinding',
      level: 'intermediate',
      summary:
        'Lead people through somewhere low and dim just before a big space, and the big space feels enormous.',
      explanation:
        'Frank Lloyd Wright kept his entrances low and dark so that the living room behind them seemed to burst open. We judge size by comparison with where we just were. So when a hall fails to impress, leave the hall alone and shrink what comes before it: lower the ceiling, bring the walls in, dim the light, then open all three at one threshold. To check it, plot how much space a person can see at each step of the walk. The line should dip, then jump.',
      naiveVsCraft: {
        naive: 'The hall falls flat, so it gets taller and wider, and still falls flat.',
        craft:
          'The hall stays the same size. A low, narrow, dim passage in front of it does the work.',
      },
      insteadOf: [
        "the big hall doesn't feel big",
        'I made the room larger and it is still not impressive',
        'walking through it feels the same everywhere',
        'there is no wow moment',
      ],
      promptFragment:
        'Use compression and release before the main space: a low, narrow, dim passage that hides it, then open height, width and light at one threshold, without enlarging the main space.',
      imagePrompt:
        'Show compression and release: a low, dark, narrow passage in the foreground framing one bright opening into a tall, wide, sunlit space with a tiny figure for scale.',
      triggerHighlight: 'compression and release',
      pitfall:
        'Every big room cannot be a reveal; leave a quiet stretch between them. In a combat game the open side may be the frightening one, and a passage that is too long or too tight only annoys.',
      relatedIds: ['weenie', 'motivated-lighting', 'visual-hierarchy'],
      specimenId: 'compression-release',
      tags: ['level design', 'architecture', 'pacing'],
    },
    {
      id: 'weenie',
      term: 'Weenie',
      aliases: ['Level-Design Weenie', 'Visual Magnet', 'Landmark'],
      domainId: 'gamefeel',
      categoryId: 'space-wayfinding',
      level: 'intermediate',
      summary:
        'A landmark you can see from far away that pulls people toward it and tells them where they are.',
      explanation:
        'Walt Disney’s word for the castle at the end of Main Street, from the sausage a trainer holds up to lead a dog across a film set. People walk toward the interesting thing they can see. Give them one landmark that stands out from everything around it, check that it shows from the entrance and from each junction, and they find the way without arrows. Let it slip out of sight for a moment and come back closer, and on arrival show them the next one.',
      naiveVsCraft: {
        naive:
          'Every street looks alike, so arrows, a minimap and a glowing trail get added on top.',
        craft:
          'One tower stands clear of the roofs. At each junction people look up and know which way to turn.',
      },
      insteadOf: [
        'I keep getting lost',
        'I did not know where to go next',
        'the map is big but nothing draws me in',
        'we had to add arrows everywhere',
      ],
      promptFragment:
        'Guide people with a level-design weenie instead of markers: one contrasting landmark visible from the entrance and from each junction, briefly hidden and revealed closer on the way, with the next one in view on arrival.',
      imagePrompt:
        'Compose the place around a level-design weenie: one tall contrasting landmark rising clear above everything at the end of the main path, with the surroundings kept low and plain.',
      triggerHighlight: 'level-design weenie',
      pitfall:
        'Two landmarks of equal pull cancel each other out. A landmark also only gets people there: the place itself still has to be worth the walk. Say “level-design weenie”, because the bare word has other meanings.',
      relatedIds: ['compression-and-release', 'visual-hierarchy', 'motivated-lighting'],
      specimenId: 'weenie-sightline',
      tags: ['level design', 'sightlines', 'navigation'],
    },
    {
      id: 'softlock',
      term: 'Softlock',
      aliases: ['Soft Lock', 'Dead-End State', 'Unwinnable State'],
      domainId: 'gamefeel',
      categoryId: 'rules-fairness',
      level: 'intermediate',
      summary: 'Everything still runs and responds, but the goal can no longer be reached.',
      explanation:
        'You drop down a ledge, and only then notice that the key was up there. The game has not crashed. The music plays, you can run and jump for as long as you like, and you can never win. To find these, list every state a person can get into, then work backward from the goal and mark every state that can still finish. Whatever is left over is a softlock. The same check works on a checkout, a sign-up form or a settings screen, though using the word there is our borrowing from games.',
      naiveVsCraft: {
        naive:
          'Testers play the intended route, it works, and a player who takes the other turn is stranded.',
        craft:
          'Reachable states minus states that can still finish comes out empty: each dead end has a way back.',
      },
      insteadOf: [
        'I got stuck and had to start over',
        'the form will not let me continue and does not say why',
        'it did not crash but there was nothing left to do',
        'refreshing the page was the only way out',
      ],
      promptFragment:
        'Audit this flow for every softlock: list each reachable state from which the goal can no longer be reached, name the move that causes it, and give each one a way out.',
      triggerHighlight: 'softlock',
      pitfall:
        'A dead end the player chose and understands is a loss, and a loss is fine if it is announced. Some game communities also say “soft lock” for loose aim targeting, so define the word when you use it.',
      relatedIds: ['coyote-time', 'shuffle-bag', 'hysteresis'],
      specimenId: 'softlock-map',
      tags: ['state graph', 'level design', 'testing'],
    },
    {
      id: 'shuffle-bag',
      term: 'Shuffle Bag',
      aliases: ['7-Bag', 'Draw Without Replacement', 'Random Bag'],
      domainId: 'gamefeel',
      categoryId: 'rules-fairness',
      level: 'intermediate',
      summary: 'Random picks that are not put back until the bag is empty, so luck feels fair.',
      explanation:
        'Roll a die for each falling piece and sooner or later the one you need stays away for forty turns. That is honest chance, and it feels like cheating. A shuffle bag works like a bag of tiles: put one of each in, draw until it is empty, refill, shake. The order is still a surprise, but bad luck now has a ceiling. With seven pieces, there can never be more than twelve others between two of the same kind. Modern falling-block games deal pieces this way.',
      naiveVsCraft: {
        naive:
          'Each pick ignores the last one, so the same sound plays three times and the rare item never comes.',
        craft:
          'Draw without putting back, refill when empty, and you can state the longest wait as a number.',
      },
      insteadOf: [
        'the random is rigged',
        'it played the same sound three times in a row',
        'I have not seen the piece I need for ages',
        'shuffle keeps giving me the same artist',
      ],
      promptFragment:
        'Use a shuffle bag instead of independent random picks: draw without replacement, refill when empty, and state the longest possible wait for any item. If two of the same in a row would be noticed, as with sounds, also block a repeat across the refill.',
      triggerHighlight: 'shuffle bag',
      pitfall:
        'A small bag can be counted: near the end the player knows what is left. Use a bigger bag if that matters, and real independent draws for dice, lotteries and anything with money in it.',
      relatedIds: ['softlock', 'coyote-time', 'hysteresis'],
      specimenId: 'shuffle-bag',
      tags: ['randomness', 'fairness', 'probability'],
    },
  ],
};
