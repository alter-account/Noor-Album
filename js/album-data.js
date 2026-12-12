/* =====================================================================
   ALBUM DATA  -  this is the ONLY file you need to edit.
   ---------------------------------------------------------------------
   • Change words:   edit any "text" line below.
   • Reorder pages:  cut/paste a whole  { ... },  block up or down.
   • Add a page:     copy any page block, change the files + text.
   • Remove a page:  delete its block (the photo files can stay put).
   • Add new photos/videos: drop them into the  media/  folder, then
     point "src" at them. (Keep photos under ~1600px wide so the album
     stays fast on phones.)
   ===================================================================== */

window.ALBUM = {

  /* ---------- Cover ------------------------------------------------- */
  title: "Noor",                              // big script title on the cover
  subtitle: "a little album, just for you",   // small line under the title
  openLabel: "Open",                          // text on the cover button
  hint: "then swipe or drag to turn the pages",

  // Optional photo on the cover (shown in a soft arch). Remove the line
  // or set it to null for a text-only cover.
  coverPhoto: {
    src: "media/bougainvillea-smile.jpg",
    alt: "You, smiling in front of pink blossoms",
    ratio: 0.75
  },

  /* ---------- Music ------------------------------------------------- */
  // Starts when she taps "Open" (browsers only allow sound after a tap).
  // The round button in the top-right corner pauses / resumes it.
  music: {
    src: "music/tasveer.mp3",   // the song file
    title: "Tasveer",           // only used for screen readers
    volume: 0.7                 // 0 (silent) to 1 (full)
  },

  /* ---------- Pages -------------------------------------------------
     Each page = a few photos/videos + one short note.

       media : list of files for this page (1 to 3 works best)
         src    path to a photo (.jpg .png .webp) or video (.mp4 .webm)
                -> videos are detected automatically, play muted + looped,
                   and only play while their page is on screen.
                   Tap a video to pause / play it.
         alt    a short description (for screen readers). Optional.
         ratio  width / height, e.g. 0.75 for a 3:4 portrait, 1.78 for
                16:9 landscape. Optional - it is measured automatically,
                this just avoids a tiny layout jump on first load.
         poster (videos only) preview image. By default the album looks
                for "<video name>-poster.jpg" next to the video.
                Use  poster: false  to skip it.

       text   : the note under the photos. Keep it short and sweet.

       layout : optional.  "auto" (default) puts portrait photos side by
                side and stacks landscape ones. Force it with
                "row" (side by side) or "stack" (one above the other).
     ------------------------------------------------------------------ */
  pages: [

    // 1
    {
      media: [
        { src: "media/bougainvillea-standing.jpg", alt: "You standing in front of a wall of pink blossoms", ratio: 0.75 },
        { src: "media/bougainvillea-petals.jpg",   alt: "You looking up at falling petals",               ratio: 0.486 }
      ],
      text: "A wall of pink blossoms, and you're still the prettiest thing in it. Then that look up at the falling petals, like the whole sky was made for you."
    },

    // 2
    {
      media: [
        { src: "media/tiara-glow.jpg", alt: "You in golden light wearing a little crown", ratio: 0.75 }
      ],
      text: "Golden light, a little crown, and a shy smile looking off to the side. You really are blessing my feed, my favourite princess."
    },

    // 3
    {
      media: [
        { src: "media/white-dress.jpg",     alt: "Mirror selfie in a white dress",          ratio: 0.75 },
        { src: "media/fingers-glance.jpg",  alt: "A glance over your fingertips",           ratio: 0.562 }
      ],
      text: "A white dress that looked like a little cloud, and a glance over your fingertips that I keep thinking about."
    },

    // 4  (two landscape videos -> stacked)
    {
      media: [
        { src: "media/lavender-car.mp4",  alt: "You in the car with a lavender flower in your hair",       ratio: 1.778 },
        { src: "media/lavender-lazy.mp4", alt: "You lying back, lavender flower in your hair, smiling",    ratio: 1.778 }
      ],
      text: "Same lavender flower, two moods: quiet and a little moody by the car window, then curled up lazily with the sleepiest smile."
    },

    // 5
    {
      media: [
        { src: "media/hair-mirror.jpg",       alt: "Long wavy hair, face hidden behind your phone", ratio: 0.562 },
        { src: "media/red-flower-mirror.jpg", alt: "Mirror selfie with a red flower and a pout",    ratio: 0.562 }
      ],
      text: "Long wavy hair, a red flower tucked in, and the pout you make when you're trying to look serious. I know you're smiling behind it."
    },

    // 6
    {
      media: [
        { src: "media/bows-pout.mp4",    alt: "Pouting with little pink bows in your hair", ratio: 0.5625 },
        { src: "media/bows-glasses.mp4", alt: "A wink in cartoon glasses",                  ratio: 0.5625 }
      ],
      text: "Bows, glasses, a wink and a pout. You are completely silly, and I wouldn't change a single thing."
    },

    // 7
    {
      media: [
        { src: "media/cat-ears.jpg",    alt: "Soft look with tiny cat ears",       ratio: 0.562 },
        { src: "media/chin-in-hand.jpg", alt: "Chin in hand, looking at the camera", ratio: 0.562 }
      ],
      text: "Tiny cat ears and the softest look, then the chin-in-hand face when the day drags on. Even bored, you have all my attention."
    },

    // 8  (a square photo + a wide one -> stacked)
    {
      media: [
        { src: "media/black-and-white.jpg", alt: "Black and white selfie, glasses on your head", ratio: 1.053 },
        { src: "media/eyes-lilac.jpg",      alt: "Your eyes up close, a lilac flower beside them", ratio: 1.93 }
      ],
      text: "Black and white, glasses pushed up on your head, a quiet little smile. And up close, those eyes with a lilac flower beside them. I could get lost in either."
    },

    // 9
    {
      media: [
        { src: "media/orange-scarf.mp4", alt: "A calm look in the car, orange scarf",   ratio: 0.75 },
        { src: "media/snack-bite.jpg",   alt: "Wide eyes and a big bite of a snack",    ratio: 0.565 }
      ],
      text: "From a calm car-window look in an orange scarf to wide eyes and a big bite of snack. Serious to silly in one ride, and I love both."
    },

    // 11
    {
      media: [
        { src: "media/car-pout.mp4",       alt: "A side-eye pout from the car",                       ratio: 1.778 },
        { src: "media/film-hibiscus.jpg",  alt: "Film-style frame, red flower, a snack hiding a smile", ratio: 1.771 }
      ],
      text: "The side-eye pout from the car, and a film-style frame with a red flower and a snack hiding your smile. Tiny moments are my favourite kind."
    },

    // 12  (single video)
    {
      media: [
        { src: "media/funny-faces.mp4", alt: "Raised brow, side-eye, grimace", ratio: 0.5625 }
      ],
      text: "Every face in the book: the raised brow, the side-eye, the grimace. I'd happily collect them all."
    },

    // 13
    {
      media: [
        { src: "media/family-ride.mp4",   alt: "A selfie, then the camera turns to the others in the car", ratio: 0.5625 },
        { src: "media/family-selfie.jpg", alt: "A cosy back-seat selfie",                                  ratio: 0.75 }
      ],
      text: "Back-seat smiles with your people. I love seeing you so at ease with them."
    },

    // 15
    {
      media: [
        { src: "media/video-call-1.jpg", alt: "Your sleepy smile on a video call",      ratio: 0.462 },
        { src: "media/video-call-2.jpg", alt: "A goofy face on a video call",           ratio: 0.462 }
      ],
      text: "A tiny screen between us, but your sleepy smile and that goofy face you pull to crack me up still get through. Distance doesn't stand a chance."
    },

    // 16
    {
      media: [
        { src: "media/us-together.jpg", alt: "The two of us on a grey day", ratio: 1.333 }
      ],
      text: "Us. A grey, chilly day, and you pointing at the sky with that grin. You make every kind of weather feel warm."
    }

  ],

  /* ---------- Last page --------------------------------------------- */
  ending: {
    script: "Always yours",    // big script line
    text: "These are only a few of my favourite moments of you, and I'm already looking forward to every one we haven't made yet.",
    againLabel: "start again"
  }
};
