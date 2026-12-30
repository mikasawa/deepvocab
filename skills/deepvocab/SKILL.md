---
name: deepvocab
description: >-
  Finds the exact word for what looks, feels or sounds wrong in 3D, images, video, interfaces,
  animation, games and audio, with the numbers to use and the mistake to avoid. Use when the user
  describes a flaw without knowing its cause, such as "looks plastic", "too flat", "feels floaty",
  "make it pop", "the counter jitters", "users keep entering it wrong" or "the music drowns out the
  voice", or asks for "more realistic" or "more polished", in code or in an image or video prompt.
  Not for routine features or bugs whose cause is already known.
---

# DeepVocab

The user sees that something is wrong and has no word for it. Find the word, fix that one thing, and tell them what it is called.

1. Look at the work first if you can: the code, the picture, the running page. The same complaint can have different causes.
2. Find the complaint in the lists below. Match the meaning, because people say it in their own words. Take one word for each separate complaint. If nothing fits, solve it without this skill.
3. Open the file linked above that word and read its entry.
   - **Code** is for code, shaders, CSS and audio. The numbers are starting points; values the project already uses come first.
   - **Prompt** is for an image or video model. Fit it to the user's scene and keep the rest of their prompt. Words that a picture cannot show have none.
   - **Right** is what it looks like when it works. **Avoid** is the usual mistake.
4. Change only what the complaint is about, then compare before and after with **Right** and **Avoid**.
5. In your answer, name the word in English, whatever language you are speaking, so the user can ask for it next time. If they want to see what it means, link its page.

## Broad complaints

These can mean several things. Pick by what you see.

- “make it more realistic”, “looks CG”: things do not sit on the ground → Contact Shadows; every surface shines the same way → Microfacet Roughness; corners are knife-sharp → Bevel & Chamfer Edges; the light comes from nowhere → Motivated Lighting
- “too flat”: both sides of the subject are equally bright → Negative Fill; the subject melts into a dark background → Rim Light; creases and corners do not darken → GTAO Ambient Occlusion; cards and panels all sit on one level → Tonal Layering
- “feels floaty”: hits have no weight → Hitstop; jumps at an edge do not register → Coyote Time; things glide on a timer → Spring-Damper Physics; an object hovers above the floor → Contact Shadows
- “looks cluttered”, “looks like a template”: everything is equally loud → Visual Hierarchy; boxes and borders everywhere → Tonal Layering; too many badges and colors → Dark Cockpit
- “sounds muddy”: music covers the voice → Sidechain Ducking; a radio or band inside the scene got muddy when reverb was added → Worldizing

## Find the word

### [Light and shadow](references/light-and-shadow.md)

- **Motivated Lighting**: lighting feels fake; where is that light coming from
- **Rim Light**: the figure disappears into the background; the character has a sticker outline
- **Volumetric Fog**: fog looks like a white overlay; the flashlight leaves a trail
- **Gobos**: wall looks empty; the light is too clean and boring; the room feels empty outside the frame; spotlight looks like a flashlight circle
- **Color Bleeding**: the red rug has no effect on the room; objects look pasted in; everything nearby turns pink
- **Contact Shadows**: feet look floaty; objects look pasted in; the mug floats above the table
- **Specular Occlusion**: metal glows in cracks; sky reflections leak indoors
- **PCSS Soft Shadows**: shadows look airbrushed; the whole shadow is razor sharp
- **GTAO Ambient Occlusion**: corners look dirty; the grooves have no depth
- **Multi-Bounce GI**: corners turn into black holes; light stops at the doorway
- **Kelvin Color Temp**: all the lights are the same white; the room feels sterile
- **Negative Fill**: the face has no shape; the lighting is flat even though I added more lights; shadows look gray and milky

### [Materials, reflections and shape](references/materials-and-shape.md)

- **Bevel & Chamfer Edges**: the edges look computer generated; the box has no edge highlights
- **Microfacet Roughness**: looks like plastic; everything looks wet; all the highlights are identical
- **Edge Wear**: the prop looks factory new; all the edges are scratched the same
- **Height-Stratified Wear**: the dirt looks pasted on evenly; the wall looks like random grunge noise; the aging feels fake and flat
- **Macro-Waviness**: walls look like flat polygons; large surfaces feel mathematically dead; the glass reflection looks too rigid and CG
- **Fresnel Effect**: looks plastic; glass looks painted on; water is a mirror from every angle
- **Subsurface Scattering**: skin looks waxy; ears look like solid stone; wax looks like chalk
- **Parallax Occlusion**: bricks look like wallpaper; the grooves vanish from the side
- **Gerstner Waves**: waves look like rolling tubes; water moves straight up and down
- **Family of Angles**: the metal looks flat and gray; there's an ugly hotspot and moving the light doesn't help; the screen is covered in glare
- **Primary, Secondary, Tertiary Forms**: lots of detail but it still looks cheap; it looks like a smooth blob with noise on it; it looks like a primitive with a texture slapped on

### [Camera and composition](references/camera-and-composition.md)

- **Tone Mapping**: everything blows out to white; bright colours turn into flat patches; highlights are clipped
- **Depth of Field & Bokeh**: the blur looks like portrait mode cutout; background lights look like mush
- **HDR Bloom**: everything has a neon halo; bright lamps have no glow
- **Shift Lens**: the building looks like it's falling over; the architecture render looks amateur; the room looks distorted even though the model is right
- **Notan**: it looks like mush as a thumbnail; it's busy but nothing stands out; the colours are nice but the picture is weak
- **Lost and Found Edges**: it looks cut out and pasted on; everything is equally sharp; it looks like a sticker instead of being in the scene
- **Tangents**: it looks like the lamp is growing out of her head; something about the framing bugs me and I can't say what; I can't tell which thing is in front
- **Counterchange**: the subject disappears halfway up; I had to add an outline to make it visible; it's flat, everything sits on one plane

### [Interface: layout, type and color](references/interface-look.md)

- **Concentric Border Radius**: corners look off; nested cards look clumsy; rounded corners feel bloated; inner corners look wrong
- **Tonal Layering**: dark mode looks muddy; too many borders
- **Dark Mode Elevation**: dark mode looks flat; cards disappear in dark mode; dark mode text glows; shadows do not show in dark mode
- **Tabular Numerals**: the counter jitters; numbers in the table look messy
- **Fitts’s Law**: hard to tap; I keep missing the button; feels fiddly
- **Optical Alignment**: buttons look off-center; the play icon is not in the middle; icons look misaligned with text
- **Visual Hierarchy**: make it pop; I don’t know where to look; everything looks equally important; the screen feels noisy
- **Typographic Measure**: wall of text; the text is tiring to read; I keep losing my line
- **APCA Perceptual Contrast**: passes contrast but still hard to read; dark mode text looks muddy; grey text disappears
- **OKLCH Color Space**: palette looks uneven; gradient goes muddy in the middle; yellow is too loud

### [Interface: structure, mistakes and states](references/interface-structure.md)

- **MECE**: I never know which menu it is under; the categories feel random; half of it ended up in Other; the same setting could be in three places
- **Information Scent**: I had to click everything to find it; the menu looks clean but nobody finds anything; people bounce straight back
- **Small Multiples**: it is a spaghetti chart; I keep going back to the legend; I cannot follow my own line; too many colours in the chart
- **Poka-Yoke**: users keep entering it wrong; we added a warning and they still do it; people pick an end date before the start date; it is too easy to break
- **Natural Mapping**: I always turn on the wrong one; I have to read the labels every time; which button belongs to which panel; the slider goes the wrong way
- **Dark Cockpit**: the dashboard is a Christmas tree; everything is green but I still have to check it all; I missed the one red thing; too many badges
- **Make Illegal States Unrepresentable**: it shows a spinner and an error at once; it says no results while it is still loading; the screen gets into weird states; we keep fixing the same glitch
- **State Architecture**: it stopped and I didn't notice; it looks the same whether it works or waits for me; I open it and have to work out what is going on; everything is on one screen all the time

### [Motion and character animation](references/motion.md)

- **Spring-Damper Physics**: UI feels robotic; the animation feels fake; make it feel more natural
- **Interruptible Transitions**: the animation glitches if I click fast; UI feels unresponsive during animations; animation jumps
- **Hysteresis**: hover flickers; the header keeps jumping; the submenu closes when I move to it
- **Twinning**: the character moves like a robot; the character is stiff; everything moves at once; it looks like a mannequin
- **Moving Hold**: it looks dead when it stops; the character freezes between moves; it floats around as if it were underwater; the idle looks like a paused video

### [Games: feel, spaces and rules](references/games.md)

- **Modular Assets**: repetitive gray boxes; impossible to iterate on levels; building levels takes forever; pieces do not line up; everything looks copy-pasted
- **Hitstop**: combat feels weightless; hits feel weak; hits go right through
- **Coyote Time**: jumping feels unfair; jumps feel unforgiving; unresponsive near platform edges; jump fails at the edge
- **Compression and Release**: the big hall doesn't feel big; I made the room larger and it is still not impressive; walking through it feels the same everywhere; there is no wow moment
- **Weenie**: I keep getting lost; I did not know where to go next; the map is big but nothing draws me in; we had to add arrows everywhere
- **Softlock**: I got stuck and had to start over; the form will not let me continue and does not say why; it did not crash but there was nothing left to do; refreshing the page was the only way out
- **Shuffle Bag**: the random is rigged; it played the same sound three times in a row; I have not seen the piece I need for ages; shuffle keeps giving me the same artist

### [Sound](references/sound.md)

- **Sidechain Ducking**: dialogue gets lost in the music; music drowns out dialogue; I cannot hear what characters say; music keeps fighting the voice
- **Audio Occlusion**: sound feels fake behind walls; sound behind wall feels fake; enemies behind walls sound like they are in the room; it is just quieter, not muffled
- **Worldizing**: the music sounds pasted on top; the radio doesn't sound like it is in the room; it sounds too clean, like a stock track; I added reverb and it just got muddy
