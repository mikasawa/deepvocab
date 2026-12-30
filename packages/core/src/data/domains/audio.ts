/**
 * Audio — live Web Audio DSP labs.
 * Canonical English base data; translations live in `src/i18n/locales/*`.
 */
import type { DomainDefinition } from '../../types/vocab';

export const AUDIO_DOMAIN: DomainDefinition = {
  id: 'audio',
  name: 'Audio & Atmosphere Craft',
  shortName: 'Audio',
  tagline:
    'Space, weight and clarity you can hear: the vocabulary of studio-grade game and product sound.',
  accentToken: '--accent-audio',
  categories: [
    {
      id: 'spatial-acoustics',
      domainId: 'audio',
      name: 'Spatial Acoustics',
      description:
        'Where a sound is, what stands between it and the listener, and what room it lives in.',
      order: 1,
    },
    {
      id: 'mix-dynamics',
      domainId: 'audio',
      name: 'Mix & Dynamics',
      description:
        'Level, loudness, spectrum and stereo field: making every layer audible without clipping.',
      order: 2,
    },
  ],
  terms: [
    {
      id: 'sidechain-ducking',
      term: 'Sidechain Ducking',
      aliases: ['Ducking', 'Sidechain Compression', 'Dialogue Ducking', 'Auto-Ducking'],
      domainId: 'audio',
      categoryId: 'mix-dynamics',
      level: 'core',
      summary: 'Music automatically gets quieter while someone is talking, then comes back.',
      explanation:
        'Like a radio DJ who drops the music under their voice and brings it back up after, ducking keeps dialogue clear without anyone riding the volume. A compressor on the music listens to the dialogue; when speech gets loud enough, it pulls the music down, and attack and release times set how fast it dips and recovers. The music never vanishes completely.',
      naiveVsCraft: {
        naive:
          'Music and dialogue at fixed levels; lines vanish under loud cues, or music is set so low it is pointless.',
        craft:
          'Dialogue keys a 3–6 dB duck on music and ambience, ~20 ms attack, 300–600 ms release, so speech sits on top and the score breathes back between lines.',
      },
      insteadOf: [
        'dialogue gets lost in the music',
        'music drowns out dialogue',
        'I cannot hear what characters say',
        'music keeps fighting the voice',
      ],
      promptFragment:
        'Use continuous envelope-following sidechain ducking across music and ambience buses with short lookahead and master headroom limiting so dialogue always cuts cleanly.',
      imagePrompt:
        'Visualize studio sidechain ducking with a vocal envelope cleanly carving real-time gain reduction into a music waveform.',
      triggerHighlight: 'sidechain ducking',
      pitfall:
        'Duck too hard or snap back too fast and the music will awkwardly pump on every syllable. Keep the dip gentle and let the release bridge the little pauses between words.',
      relatedIds: ['audio-occlusion', 'hitstop', 'hysteresis'],
      specimenId: 'sidechain-headroom',
      tags: ['compression', 'dialogue', 'bus'],
    },
    {
      id: 'audio-occlusion',
      term: 'Audio Occlusion',
      aliases: ['Occlusion Muffling', 'Wall Occlusion', 'Low-Pass Occlusion'],
      domainId: 'audio',
      categoryId: 'spatial-acoustics',
      level: 'core',
      summary: 'Sounds behind a wall get muffled and boomy, not just quieter.',
      explanation:
        'Your neighbor’s party through the wall is all thumping bass and no lyrics. Walls let low frequencies through far better than high ones, so blocked sounds turn dull. Audio occlusion casts a ray from the listener to each sound; if a wall is in the way, it applies a low-pass filter and a small volume drop based on the material and thickness — to both the direct sound and its reverb.',
      naiveVsCraft: {
        naive:
          'Volume drops by 6 dB behind a wall; the sound stays bright and crisp, as if heard through a gap.',
        craft:
          'Low-pass cutoff slides from 20 kHz to ~800 Hz with wall thickness, plus a modest gain trim, smoothed over 50–150 ms as the listener moves.',
      },
      insteadOf: [
        'sound feels fake behind walls',
        'sound behind wall feels fake',
        'enemies behind walls sound like they are in the room',
        'it is just quieter, not muffled',
      ],
      promptFragment:
        'Model continuous partial audio occlusion with edge diffraction around obstacles, smooth distance-scaled low-pass filtering, and attenuated reverb reflections.',
      imagePrompt:
        'Illustrate architectural audio occlusion where bright sound waves hit a concrete wall and emerge low-passed and muted.',
      triggerHighlight: 'audio occlusion',
      pitfall:
        'Don’t flip the filter on a single raycast hit — thin props and doorframes will make it flicker on and off. Cast a few rays (or add a small deadzone) and don’t muffle sounds so hard that players lose useful gameplay cues.',
      relatedIds: ['sidechain-ducking', 'hysteresis', 'volumetric-fog'],
      specimenId: 'audio-occlusion',
      tags: ['low-pass', 'raycast', 'filter'],
    },
    {
      id: 'worldizing',
      term: 'Worldizing',
      aliases: ['Worldising', 'Futzing', 'Source Music Treatment'],
      domainId: 'audio',
      categoryId: 'spatial-acoustics',
      level: 'deep',
      summary:
        'Making a clean recording sound as if it is really playing inside the scene, from that radio, in that room.',
      explanation:
        'For American Graffiti, Walter Murch and George Lucas played the songs through a loudspeaker in a yard and recorded them again as they walked around it, so that the music belonged to the street. That is worldizing. In software: name the thing that plays the sound and the place it plays in, keep only the band that small speaker could reproduce, convolve the result with the impulse response of the room, then blend back toward the clean recording when the scene lets the music take over. Purists still go and re-record it on location.',
      naiveVsCraft: {
        naive:
          'The studio track is laid over the scene, or a hall reverb is added and it turns to mud.',
        craft:
          'First the speaker, then the room, then the distance. With eyes shut you can say what is playing and how big the place is.',
      },
      insteadOf: [
        'the music sounds pasted on top',
        "the radio doesn't sound like it is in the room",
        'it sounds too clean, like a stock track',
        'I added reverb and it just got muddy',
      ],
      promptFragment:
        'Apply worldizing to in-scene music: band-limit it to the device that plays it, convolve it with the impulse response of that room, set direct sound against reflections by distance, and crossfade to the clean mix when it becomes score.',
      triggerHighlight: 'worldizing',
      pitfall:
        'Reverb alone is not worldizing. Skip the speaker stage and you get a studio track in a cave. It is also a different job from audio occlusion, which is about a wall in the way.',
      relatedIds: ['audio-occlusion', 'sidechain-ducking', 'motivated-lighting'],
      specimenId: 'worldizing-room',
      tags: ['film sound', 'convolution', 'source music'],
    },
  ],
};
