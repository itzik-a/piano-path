/* Lessons for Chopin's Waltz in B minor, Op. 69 No. 2 (stage item s1r0).
   Bar numbers follow the score I learn from (Michael Kravchuk's edition: the upbeat is bar 0, the Trio starts in bar 49,
   the last bar is 81). Lesson ids are saved progress: never rename or reuse one. */
import type { LessonPlan } from "../lessons";

export const op69n2: LessonPlan = {
  piece: "s1r0",
  score: "Bar numbers follow Michael Kravchuk's edition: the upbeat is bar 0, the 1st and 2nd endings are bars 16 and 17, Fine is in bar 49, the Trio runs from bar 49 to 81.",
  about: "Written in 1829 and published after Chopin's death. The form: A in B minor (bars 0–17, repeated), a middle section in dotted rhythm (17–31), a staccato bridge (32–33), A again to Fine (34–49), then a Trio in B major (49–81) and da capo to Fine. Moderato and dolente: melancholy and singing, never heavy.",
  tempo: "Aim for about ♩ = 120 with rubato. Pianists range roughly from 110 to 135.",
  listen: ["Arthur Rubinstein, complete waltzes", "Dinu Lipatti, the 14 waltzes (1950)", "Claudio Arrau, complete waltzes", "Alice Sara Ott, complete waltzes"],
  listenNote: "Recordings use other editions, so small differences in notes and ornaments are normal: play what's in your score.",
  sections: [
    { bars: "0–4", name: "Theme", key: "B minor", harm: "i – V⁴₃ – V⁶₅ – i", note: "Accented upbeat F♯, a sighing turn in bar 1 (dolente), the leading note A♯ held in bar 2. Bass B – C♯ – A♯ – B." },
    { bars: "5–10", name: "Climb and fall", key: "B minor", harm: "i – vii°⁷/V – V⁷ (over a B pedal) – i – V⁴₃", note: "The line climbs to the high D (bar 6, mf), sighs on it, falls in bar 8 and comes to rest on A♯ in bar 10." },
    { bars: "11–17", name: "Close and cadence", key: "B minor", harm: "V⁷ – i – i⁶ – … – i⁶₄ – V⁷ – i", note: "The theme's close (11–12), then the cadence phrase: grace note and high octave in 13, falling to the end. 1st ending runs back to the repeat, 2nd ending leads on." },
    { bars: "17–31", name: "Middle section", key: "D major / B minor", harm: "Bass: C♯ D A D | C♯ D A F♯ (rit., V) | F♯ B A D | C♯ D", note: "Dotted-quarter melody. The long notes fall by step (G, F♯, E) and the pattern comes three times, from bars 18, 22 and 26." },
    { bars: "32–33", name: "Bridge", key: "B minor", harm: "… – V⁷ (bass F♯, then A♯ → B)", note: "Staccato, a chromatic fall D – C♯ – C♮ – B – B♭ – A leading back to the theme." },
    { bars: "34–49", name: "Theme returns", key: "B minor", harm: "As bars 1–16, Fine in bar 49", note: "Bar 34 is the theme made chromatic and staccato, bar 35 has an fz upbeat. Bars 39–49 are bars 6–16 again, f where the first time was mf." },
    { bars: "49–57", name: "Trio", key: "B major", harm: "I – V⁶₅ – I – V⁶₅ | I – V⁷ – I – V⁷", note: "A singing phrase (D♯ E D♯ C♯ D♯ E, then an accented G♯) with its echo, then the dotted figure with repeated notes." },
    { bars: "58–65", name: "Trio, second time", key: "B major", harm: "As 50–57, V⁷/V in bar 64", note: "p, then mp; cresc. from bar 64." },
    { bars: "66–73", name: "Trio, third time", key: "B major", harm: "As 50–57", note: "f, echo mf, f again, dim. in bar 72." },
    { bars: "74–81", name: "Coda", key: "B major, darkened", harm: "D♮ borrows B minor; vii°⁷ (A♯ C♯ E G♮) in bar 75; ends on V", note: "pp, cresc. from 76, mf at 78. Bar 81's F♯ is the upbeat back to the waltz: da capo to Fine." },
  ],
  lessons: [
    /* ---------- Step 1: notes, hands separately ---------- */
    {
      id: "s1r0:01", phase: 0, bars: "all", t: "Map the piece",
      goal: "Know the form before learning notes, so every bar has a place.",
      how: [
        "Listen to two of the recordings with your score open, following the bar numbers.",
        "Mark the sections in your score: A 0–17 (repeated), middle 17–31, bridge 32–33, A again 34–49 (Fine), Trio 49–81.",
        "Find what repeats: bars 39–49 are bars 6–16 again, and the Trio's four-bar phrases come back six times. There is less to learn than it looks.",
        "At the end, da capo: back to the start and on to Fine in bar 49, usually without the repeat.",
      ],
      done: "You can name the section of any bar number and hum the opening theme.",
    },
    {
      id: "s1r0:02", phase: 0, bars: "0–17", t: "Left hand, section A",
      goal: "The waltz bass: a low note, two light chords, and the leaps between them.",
      how: [
        "The bass notes alone, as a tune: B C♯ A♯ B | B B B B | B C♯ F♯ B | D E F♯ B. Then add the chords.",
        "5 on the bass. Set the chord's shape in the hand while it travels, so it lands whole.",
        "Before leaving a chord, look at the next bass note. Land close to the key, without a gap in the sound.",
        "Bar 11 has the widest jump, down to the low F♯: practise bars 10–11 on their own.",
      ],
      tempo: "♩ = 80",
      done: "Bars 0–17 twice without stopping, eyes on the score.",
    },
    {
      id: "s1r0:03", phase: 0, bars: "0–8", t: "Right hand, the theme",
      goal: "The melody with one fixed fingering.",
      how: [
        "Use the printed fingering and write in any change you make. Then keep it: the same fingers every time is what makes it reliable at tempo.",
        "Bar 1: the turn on F♯ and the fall after it. Keep the fingers close to the keys, barely lifting.",
        "Bar 5 climbs to the high D (finger 4), bars 6–7 lean on it, bar 8 falls in one line.",
        "Play with the dynamics from the first day: a mp line is easier to learn than a loud one.",
      ],
      tempo: "♩ = 72",
      done: "Bars 0–8 three times in a row with the same fingering and no hesitation.",
    },
    {
      id: "s1r0:04", phase: 0, bars: "9–17", t: "Right hand, the close",
      goal: "The end of section A, both endings included.",
      how: [
        "Bars 9–10 come to rest on the long A♯; bars 11–12 are the theme's close.",
        "Bar 13: the grace note goes on the beat and very short, then the high D sings.",
        "Bars 14–15 are one falling line. Practise the 1st ending (16) into bar 1, and the 2nd ending (17) into bar 18.",
      ],
      tempo: "♩ = 72",
      done: "Bars 9–17 with both endings, three times clean.",
    },
    {
      id: "s1r0:05", phase: 0, bars: "17–34", t: "Left hand, middle section and bridge",
      goal: "A bass line that walks: hear it as a second melody.",
      how: [
        "The bass notes alone: C♯ D A D | C♯ D A F♯ | F♯ B A D | C♯ D G F♯, then B in bar 34.",
        "The low A (bars 20, 24, 28) and low F♯ (25, 26, 33) are big leaps: practise each with the bar before it.",
        "Bar 33: the A♯ on beat 3 joins smoothly to the B of bar 34. It's the bass leading home.",
      ],
      tempo: "♩ = 80",
      done: "Bars 17–34 twice clean, eyes on the score.",
    },
    {
      id: "s1r0:06", phase: 0, bars: "17–31", t: "Right hand, the dotted rhythm",
      goal: "The middle section's melody in exact rhythm.",
      how: [
        "Count aloud 1 & 2 & 3 &: the dotted quarter takes 1 & 2, the three eighths fall on 2-&, 3 and 3-&.",
        "The pattern comes three times (from bars 18, 22 and 26) and its long notes fall by step. Learn the first time, then mark what changes.",
        "The B♭s in bars 17–18 lean onto A: give them a little weight.",
        "Bar 25 slows down (rit.); bar 26 is a tempo, back in time at once.",
      ],
      tempo: "♩ = 72",
      done: "Bars 17–31 once counting aloud, then twice clean in exact rhythm.",
    },
    {
      id: "s1r0:07", phase: 0, bars: "32–38", t: "Right hand, staccato bridge and the return",
      goal: "Light, even staccato, and the theme coming back changed.",
      how: [
        "Bars 32–34: short and light, from the fingertips with a loose hand. The printed fingering (5 at the top, then 3 1 4 2 in bar 34) carries you through the chromatic steps.",
        "Bar 35: the fz on the upbeat A is a sudden accent, not the start of a loud passage.",
        "Compare bars 34–38 with bars 1–5: the same theme, now chromatic. Mark the differences in the score.",
      ],
      tempo: "♩ = 72",
      done: "Bars 32–38 three times clean, with the staccato even.",
    },
    {
      id: "s1r0:08", phase: 0, bars: "39–49", t: "Both hands separately: what's the same, what's new",
      goal: "The second A section, learned from the first.",
      how: [
        "Bars 39–49 are bars 6–16 again: play them from what you know, score open.",
        "The differences: f in bars 39 and 46 (mf the first time), and bar 49 stops on B: Fine.",
        "Each hand alone, then check every note against the score once.",
      ],
      tempo: "♩ = 72",
      done: "Bars 34–49 twice clean with each hand.",
    },
    {
      id: "s1r0:09", phase: 0, bars: "49–81", t: "Left hand, the Trio and coda",
      goal: "The B major bass, and the turn to minor at the end.",
      how: [
        "Five sharps: play the B major scale once to set the hand.",
        "The bass mostly rocks between B and A♯ under the singing phrases, and between B and F♯ under the dotted ones. Circle the few other bass notes.",
        "Bars 74–81: the D♮ chords darken it to B minor. Circle every natural.",
        "Bar 81 leads back to the start: practise bars 80–81 into bar 1.",
      ],
      tempo: "♩ = 80",
      done: "Bars 49–81 twice clean, eyes on the score.",
    },
    {
      id: "s1r0:10", phase: 0, bars: "49–73", t: "Right hand, the Trio",
      goal: "The singing phrase and the dotted figure with its repeated notes.",
      how: [
        "The singing phrase (D♯ E D♯ C♯ D♯ E, then the long G♯): even, quiet eighths, and a full, round tone on the accented G♯.",
        "The dotted figure from bar 54: a dotted eighth and a short sixteenth, never a triplet.",
        "Repeated notes change fingers as printed (5-4-3 in bar 54). Keep that from the start: it is what keeps them even at tempo.",
        "Learn 49–57. Bars 58–73 are the same phrases with new dynamics and a few changed notes: find them.",
      ],
      tempo: "♩ = 72",
      done: "Bars 49–73 twice clean, repeated notes with the printed fingers.",
    },
    {
      id: "s1r0:11", phase: 0, bars: "74–81", t: "Right hand, the coda",
      goal: "The naturals, and the way back to the waltz.",
      how: [
        "D♮ in bars 74 and 76, G♮ in 75 and 77: they are the point of the coda. Learn them with their darker sound in your ear.",
        "Bars 78–80: the dotted figure falls to the end. Bar 81's F♯ is the upbeat back to bar 1.",
      ],
      tempo: "♩ = 72",
      done: "Bars 74–81 and on into bar 1, three times clean.",
    },

    /* ---------- Step 2: hands together, slow ---------- */
    {
      id: "s1r0:12", phase: 1, bars: "all", t: "Pedal with the left hand",
      goal: "Clean legato pedal before the hands go together.",
      how: [
        "Change the pedal with each new bass note: lift as the bass key goes down, press again just after it sounds. In most bars that is one pedal per bar.",
        "Left hand alone with pedal, through the whole piece. Listen for gaps between bass notes and for blur.",
        "Bars 32–34: little or no pedal, so the staccato stays dry.",
      ],
      tempo: "♩ = 60",
      done: "The left hand with pedal from start to end, no gaps and no blur.",
    },
    {
      id: "s1r0:13", phase: 1, bars: "0–8", t: "Hands together, the theme",
      goal: "Melody and waltz bass in time, with the accompaniment soft from day one.",
      how: [
        "Metronome on every beat. The bass sounds with the melody note on beat 1; the chords fall on 2 and 3, under the eighths.",
        "Left-hand chords soft from the start, so you never learn a loud accompaniment.",
        "If a bar wobbles, stop: play it three times more slowly, then rejoin the phrase.",
      ],
      tempo: "♩ = 60",
      done: "Bars 0–8 three times in a row, clean, with pedal.",
    },
    {
      id: "s1r0:14", phase: 1, bars: "9–17", t: "Hands together, the close and the repeat",
      goal: "Section A complete, endings and repeat included.",
      how: [
        "The grace note in bar 13 goes with the left hand's D on the beat.",
        "Play bars 15–16 into bar 1 (the repeat), then 15–17 into bar 18.",
      ],
      tempo: "♩ = 60",
      done: "Bars 0–17 with the repeat, twice without stopping.",
    },
    {
      id: "s1r0:15", phase: 1, bars: "17–25", t: "Hands together, dotted rhythm over the waltz",
      goal: "The dotted melody exactly placed against even chords.",
      how: [
        "Tap it on your lap first. Left hand: bass, chord, chord. Right hand: long, then three shorts. The first short falls between the left hand's two chords.",
        "Then at the piano, counting aloud.",
        "Bar 25: slow down together. Both hands share the rit.",
      ],
      tempo: "♩ = 60",
      done: "Bars 17–25 three times clean in exact rhythm.",
    },
    {
      id: "s1r0:16", phase: 1, bars: "26–34", t: "Hands together, a tempo and the bridge",
      goal: "Back in tempo after the rit., then staccato over a smooth bass.",
      how: [
        "Start in bar 24 so the rit. and the a tempo are part of the practice.",
        "Bars 32–34: right hand staccato while the left hand stays smooth (A♯ into B). Practise these at half speed until each hand keeps its own touch.",
      ],
      tempo: "♩ = 60",
      done: "Bars 24–34 three times clean.",
    },
    {
      id: "s1r0:17", phase: 1, bars: "34–49", t: "Hands together, the theme returns",
      goal: "The second A section to Fine.",
      how: [
        "Bar 35's fz is in the right hand only; the left hand stays even.",
        "Bars 39–49 as you played 6–16, now f where it was mf.",
      ],
      tempo: "♩ = 60",
      done: "Bars 32–49 twice without stopping.",
    },
    {
      id: "s1r0:18", phase: 1, bars: "49–65", t: "Hands together, the Trio",
      goal: "The singing phrases and the dotted figure over the waltz bass.",
      how: [
        "The sixteenth in the dotted figure falls just before the left hand's next chord: listen that the two don't land together.",
        "The long G♯s: hold them through the bar while the left hand keeps going.",
      ],
      tempo: "♩ = 60",
      done: "Bars 49–65 three times clean.",
    },
    {
      id: "s1r0:19", phase: 1, bars: "66–81", t: "Hands together, the Trio's end and the coda",
      goal: "To the end of the piece and back to the start.",
      how: [
        "Bars 74–77: the naturals in both hands. Go slowly enough to hear the change of colour.",
        "Play bars 79–81 straight into bar 1: the da capo is part of the piece.",
      ],
      tempo: "♩ = 60",
      done: "Bars 66–81 and into bar 1, three times clean.",
    },
    {
      id: "s1r0:20", phase: 1, bars: "seams", t: "The joins between sections",
      goal: "No stops where one section hands over to the next.",
      how: [
        "Start two bars before each join and play two bars past it: 15–19, 30–35, 47–51, 72–76, and 80–81 into bar 2.",
        "Joins are where performances break down, because they are practised least. Give each one its own repetitions.",
      ],
      tempo: "♩ = 60",
      done: "Each join three times clean.",
    },
    {
      id: "s1r0:21", phase: 1, bars: "all", t: "The whole piece, slowly",
      goal: "A first complete run-through.",
      how: [
        "From the start, with the repeat, through the Trio and da capo to Fine, with pedal.",
        "Don't stop for a wrong note: keep the left hand going and pick up the melody at the next beat.",
        "Afterwards, write down where it went wrong. Those are tomorrow's spots.",
      ],
      tempo: "♩ = 60–66",
      done: "The whole piece without stopping, on two different days.",
    },

    /* ---------- Step 3: up to tempo ---------- */
    {
      id: "s1r0:22", phase: 2, bars: "10–11, 19–20, 24–26, 32–33, 43–44", t: "Left-hand leaps at speed",
      goal: "Leaps that land without looking.",
      how: [
        "Jump and hover: play the bass, move to the chord and stop with the fingers resting on its keys, silently. Then play it.",
        "Then bass and chord in rhythm, eyes on the score. Move early and fast; land slowly and quietly.",
        "Raise the metronome a few clicks at a time.",
      ],
      tempo: "♩ = 120",
      done: "Each leap five times in a row at ♩ = 120 without looking down.",
    },
    {
      id: "s1r0:23", phase: 2, bars: "8, 13–16, 41, 46–48", t: "Eighth-note runs in rhythms",
      goal: "Even eighths at tempo.",
      how: [
        "Play each run in long-short, then short-long rhythm, then stopping after every three notes.",
        "Then straight, with the metronome a few clicks slower than your top tempo, then up.",
        "Keep the fingering exactly as learned.",
      ],
      tempo: "♩ = 100 → 120",
      done: "Each run three times even at ♩ = 120.",
    },
    {
      id: "s1r0:24", phase: 2, bars: "54–57, 62–65, 70–73, 78–80", t: "Trio: dotted figure and repeated notes at tempo",
      goal: "Light sixteenths and even repeated notes.",
      how: [
        "The sixteenth is light and belongs to the note after it, never to the one before.",
        "Repeated notes: change fingers close to the key, letting it rise only halfway.",
        "Practise each bar as a loop, then the four bars together.",
      ],
      tempo: "♩ = 120",
      done: "All four passages clean at ♩ = 120.",
    },
    {
      id: "s1r0:25", phase: 2, bars: "32–35", t: "Staccato bridge at tempo",
      goal: "A quick, even staccato that stays light.",
      how: [
        "Play to the 3rd note and stop, then to the 6th, then the whole bar.",
        "The wrist stays loose; the forearm guides the hand down the chromatic steps.",
        "Then the whole bridge into the fz of bar 35.",
      ],
      tempo: "♩ = 120",
      done: "Bars 32–35 three times even at ♩ = 120.",
    },
    {
      id: "s1r0:26", phase: 2, bars: "0–17, 34–49", t: "Tempo ladder: the A sections",
      goal: "Section A at performance tempo.",
      how: [
        "80, 92, 104, 116, 120: two clean takes at one tempo before moving up.",
        "The next day, start one notch below yesterday's best.",
        "If a tempo won't go clean, drop two notches and work the spot that broke.",
      ],
      tempo: "♩ = 80 → 120",
      done: "Bars 0–17 and 34–49, each twice clean at ♩ = 120.",
    },
    {
      id: "s1r0:27", phase: 2, bars: "17–34", t: "Tempo ladder: the middle section",
      goal: "The middle section and bridge at tempo.",
      how: [
        "The same ladder as for the A sections.",
        "At speed, keep the dotted rhythm sharp: the eighths must not slide toward triplets.",
      ],
      tempo: "♩ = 80 → 120",
      done: "Bars 17–34 twice clean at ♩ = 120, the rit. in bar 25 included.",
    },
    {
      id: "s1r0:28", phase: 2, bars: "49–81", t: "Tempo ladder: the Trio and coda",
      goal: "The Trio at tempo.",
      how: [
        "The same ladder, and on to bar 1.",
        "Listen that the long G♯s still sing at the faster tempo: don't shorten them.",
      ],
      tempo: "♩ = 80 → 120",
      done: "Bars 49–81 twice clean at ♩ = 120.",
    },
    {
      id: "s1r0:29", phase: 2, bars: "all", t: "The whole piece at tempo",
      goal: "One unbroken performance at tempo, recorded.",
      how: [
        "With the metronome at ♩ = 108, then without it at your own tempo.",
        "Record it. Listen for rushing in the eighth-note runs and dragging in the long notes.",
      ],
      tempo: "♩ = 108, then ~120",
      done: "A recording at about ♩ = 120 without stopping.",
    },

    /* ---------- Step 4: polishing ---------- */
    {
      id: "s1r0:30", phase: 3, bars: "all", t: "Melody over accompaniment",
      goal: "A singing right hand over a soft left hand.",
      how: [
        "Left hand alone: chords pp, bass a little louder.",
        "Right hand alone, singing: weight from the arm into the top of each note.",
        "Together. If the long notes don't carry over the chords, the chords are too loud.",
        "An exercise: press the left-hand chords silently (keys down, no sound) while the bass and the melody sound.",
      ],
      done: "In a recording you can hear the melody's long notes carry over the chords.",
    },
    {
      id: "s1r0:31", phase: 3, bars: "all", t: "The waltz lilt and rubato",
      goal: "A waltz in one beat to the bar, with Chopin's kind of rubato.",
      how: [
        "Weight on the bass on beat 1; the chords on 2 and 3 light and a little detached, not staccato.",
        "Rubato as Chopin taught it: the left hand keeps time while the right hand leans ahead or lingers and then catches up.",
        "A test: metronome at 40, one click per bar (♩ = 120). Let the melody breathe inside the bar and meet the click on each downbeat.",
        "Don't stretch beat 2 the way a Viennese waltz does: this is a melancholy song, not a dance hall.",
      ],
      done: "Bars 0–17 with the one-per-bar click, free inside the bar and on every downbeat.",
    },
    {
      id: "s1r0:32", phase: 3, bars: "0–17", t: "Shaping section A",
      goal: "Each phrase with a direction and a top.",
      how: [
        "mp, dolente at the start. The accented upbeats are weight, a leaning, never a hit.",
        "The A♯ of bar 2 is the leading note: let it sing, and play the next F♯ softer.",
        "Bar 5 grows (the hairpin) to mf at the high D in bar 6, the top of the phrase. Bar 8 falls, p at bar 9.",
        "cresc. in bar 12 to mf at the high octave in bar 13, dim. from bar 15. Let the last note of each phrase be its softest.",
      ],
      done: "In a recording, the first page sounds like phrases, not bars.",
    },
    {
      id: "s1r0:33", phase: 3, bars: "17–49", t: "Shaping the middle section and the return",
      goal: "A story in the sequence, and contrast in the return.",
      how: [
        "Bars 18–31: three statements of one pattern, each a slightly different colour. Follow the hairpins as printed.",
        "Bar 25: real time taken over the bass F♯, then a tempo in bar 26 without a jolt.",
        "Bars 32–34 playful and light; bar 35's fz as a surprise.",
        "The f at bar 39 bigger than the first time's mf, then dim. through bar 48 into Fine.",
      ],
      done: "A recording where the middle section and the return each sound different from section A.",
    },
    {
      id: "s1r0:34", phase: 3, bars: "49–73", t: "The Trio's character",
      goal: "Warmer, brighter: B major after B minor.",
      how: [
        "p, singing. Each phrase has an echo: p then mp (50, 52 and 58, 60), f then mf (66, 68). Make the difference real.",
        "On the long G♯s, listen to the sound fade, and start the next note at that level.",
        "cresc. from bar 64 to f in bar 66; dim. in bar 72.",
        "Some pianists take the Trio a little slower. Try both and choose.",
      ],
      done: "You've chosen a Trio tempo, and the echoes are audible in a recording.",
    },
    {
      id: "s1r0:35", phase: 3, bars: "74–81", t: "The coda's colour and the way back",
      goal: "The pp darkening, and a breath before the da capo.",
      how: [
        "pp at bar 74: the D♮ turns the light off. Try the left pedal (una corda) for bars 74–75.",
        "cresc. from bar 76, mf at bar 78, a slight broadening in 79–80.",
        "A breath, then the upbeat F♯ into the da capo as if starting the piece again.",
      ],
      done: "The coda sounds darker than the Trio, and the return to bar 1 is unhurried.",
    },
    {
      id: "s1r0:36", phase: 3, bars: "all", t: "Pedal, refined",
      goal: "Pedal you hear, not pedal you notice.",
      how: [
        "Record a passage and listen only to the pedal: blur in the runs (8, 13–15, 41, 46–48), gaps between bass notes, the dry bridge (32–34).",
        "Try shallower pedal in the runs instead of lifting completely.",
        "At the end of a phrase, lift the pedal together with the hands.",
      ],
      done: "A recording without blur or gaps you can hear.",
    },
    {
      id: "s1r0:37", phase: 3, bars: "all", t: "Memory",
      goal: "Play it from memory, and start anywhere.",
      how: [
        "Memorise by section. Landmarks to start from: bars 1, 5, 11, 13, 18, 26, 32, 34, 39, 50, 54, 58, 66, 74.",
        "Away from the piano, say the bass line and the harmony of each section aloud.",
        "Each hand alone from memory, then together.",
        "The test: pick a landmark at random and start there.",
      ],
      done: "You can start from any landmark from memory, hands together.",
    },
    {
      id: "s1r0:38", phase: 3, bars: "all", t: "Record and review",
      goal: "Hear it as a listener would.",
      how: [
        "Record the whole piece and listen with the score.",
        "Write down the three biggest things: wrong notes, balance, rhythm or pedal.",
        "Fix one a day, then record again a week later.",
      ],
      done: "Two recordings a week apart, the second fixing the first's three things.",
    },
    {
      id: "s1r0:39", phase: 3, bars: "all", t: "Cold run-throughs",
      goal: "Play it well the first time, without warming up on it.",
      how: [
        "At the start of a practice, before touching the piece: play it start to end, with the repeat, Trio and da capo to Fine.",
        "No stopping, whatever happens. Keep the left hand going.",
        "Note where it went wrong and fix those spots afterwards.",
      ],
      done: "Three days in a row without a stop.",
    },
    {
      id: "s1r0:40", phase: 3, bars: "all", t: "Perform it",
      goal: "The piece, start to end, for someone listening.",
      how: [
        "Play for someone, in person or on a video call, or record a single take as if for an audience.",
        "Walk to the piano, sit, wait until it's quiet, play, and stay still to the end of the last note.",
      ],
      done: "One performance from start to end without a stop, at your tempo, with the shaping you've worked on.",
    },
  ],
  keep: [
    "A cold run-through, then fix one spot.",
    "Slowly, hands together at ♩ = 80, listening to the balance of melody and chords.",
    "Left hand alone with pedal, eyes on the score.",
    "From memory: start from three landmarks at random.",
    "The Trio's dotted figures and repeated notes, slowly with the printed fingers.",
    "Record it and listen back once.",
  ],
};
