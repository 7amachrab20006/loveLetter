/* ==========================================================================
   LOVE LETTER 2.0 — EDITABLE PERSONAL CONTENT
   Customize any message, date, photo, star wish, or note below.
   ========================================================================== */

window.LOVE_CONFIG = {
  /* ---------- Background Music ---------- */
  music: {
    title: "Ramy Sabry — Kelma",
    youtubeId: "LF13_TQUxLU", // https://youtu.be/LF13_TQUxLU
    audioFile: "", // Optional: put an MP3 file path here (e.g. "assets/kelma.mp3") for ad-free playback
    fallbackToPiano: true
  },

  /* ---------- Chapter 1: The Heart Experience ---------- */
  heart: {
    intro: "I have something special for you...",
    hint: "This little heart is waiting for you. Tap it to fill it with love. ❤️",
    step: 5, // % added per tap (5 = 20 taps)
    milestones: {
      10: "Every little thing about you makes me smile.",
      25: "You’re becoming my favorite part of every day.",
      50: "If I could choose again, I’d still choose you.",
      75: "My heart feels at home with you.",
      100: "And this is still not enough to show you how much I love you."
    },
    particlePhrase: "Every beat of my heart has a reason. You.",
    doneSub: "You did it, baby... my heart has been yours all along. ❤️",
    floating: [
      "You’re my favorite notification.",
      "I wish I could hug you right now.",
      "My favorite place is wherever you are.",
      "You make my world softer."
    ]
  },

  /* ---------- Chapter 2: The Magical Universe (Shooting Stars) ---------- */
  sky: {
    eyebrow: "Chapter II · Under Our Sky",
    title: "Every star holds something I adore about you",
    hint: "Tap the glowing stars to light up our constellation",
    finalWish: "If I could make one wish, I'd find you in every lifetime.",
    stars: [
      { id: 1, x: 18, y: 26, label: "Star I", message: "Your smile makes everything better." },
      { id: 2, x: 76, y: 22, label: "Star II", message: "You make ordinary moments extraordinary." },
      { id: 3, x: 34, y: 48, label: "Star III", message: "I love the way you make me feel." },
      { id: 4, x: 66, y: 44, label: "Star IV", message: "I wish I could hug you right now." },
      { id: 5, x: 24, y: 68, label: "Star V", message: "You inspire me to become a better person." },
      { id: 6, x: 74, y: 66, label: "Star VI", message: "Even your smallest laugh stays in my head all day." }
    ]
  },

  /* ---------- Chapter 3: The Cinematic Love Letter ---------- */
  letter: {
    eyebrow: "Chapter III · Words From My Heart",
    sealHint: "Tap the wax seal to open your letter",
    paragraphs: [
      "Ya rouhi ya a7la 7aja saretli fi 7yeti N7ebek ta3rf elli enti mouch juste we7da n7ebha enti insanet n7eb n3ich m3aha kol chay N7ebek fi ayemek el behin w fi ayemek el s3ab ki tkoun far7ana w ki tkoun te3ba ki tkoun ta7ki barcha w ki tkoun ma3andekch 7atta kelma t9oulha",
      "N7ebek ta3ref elli ma fama 7atta version mennek lezemha tetbadel bech n7ebha Tnajem tkoun enti b kol tafasilik b kol 3youbek b kol khoufek w 9la9ek 3omrek ma t7ess rou7ek lezemek todhher 9weya m3aya Ken nharek s3ib iji 3andi Ken t7eb tebki abki fi 7odhni Ken t7eb teskot noskotou ma baadhna I want you to feel that you never have to face everything alone",
      "W rani proud bik barcha akther melli tnajjem tetkhayel Nchouf 9addeh ta3ti men rou7ek 9addeh te7awel 9addeh tet3eb bech tousel l eli t7eb 3lih W hata ki enti ma tchoufich rou7ek b 3iniya ena nchouf fik ensena 3andha 9ima kbira barcha Ma n7ebekch ken ki tkoun nej7a w far7ana n7ebek hata ki teda3ther ki tet3eb ki ma ta3refch chnowa ta3mel You don’t have to earn my love by being perfect",
      "W fama 7aja n7ebek tfhemha ena ma n7ebch nkoun juste sabab fi dho7ka mte3k n7eb zeda nkoun el blassa eli terte7 feha The person you can run to without being afraid of being judged The arms you can fall into when the world gets too heavy N7ebek t7es m3aya bel emen bel ra7a w bel 7ob eli ma ykhalikch tkhaf men ghodwa",
      "Sometimes n7ess elli el kelmet “n7ebek” sghira barcha 9odem eli fi 9albi Kifeh najjem nfasserlek elli existence mte3ek wa7adha wallat ta3mel far9 fi ayamety Kifeh n9ollek elli dho7ka mte3k tnajem tbaddelli nhar kemel W elli hata asghar details fik wallit n7ebhom 5aterhom enti",
      "I don’t promise you a perfect love story ama nou3dek b 7aja bech dima n7awel nkoun rajel yestehel 9albek bch nesm3k nefhemek na7tarmk n9adderek w ma nkhalich ay disagreement yensa el 7ob w el respect eli binetna And if one day you forget how beautiful precious and special you are please come back to me I’ll remind you a thousand times if I have to",
      "I wish you could see yourself through my eyes just for a minute Maybe then you’d understand why my heart feels so lucky to have you",
      "N7ebek ya rou7 9albi mouch ken lyoum mouch ken ki kol chay behi n7ebek fi kol el versions mte3ek fi kol mar7la men 7yetek w fi kol nhar jdid mazelt ma 3rafnehech , Ure my favorite person my safest feeling and one of the most beautiful things life has ever given me",
      "Ya rabi ykhalik leya ,Nhebk more than I’ll ever be able to explain"
    ],
    signature: "Forever yours,\nWith all my heart ♡",
    secret: "One more thing... If I had to live this life a thousand times, I’d search for you in every single one."
  },

  /* ---------- Chapter 4: The Memory Universe ---------- */
  memories: {
    eyebrow: "Chapter IV · Our Little Moments",
    title: "The Memory Universe",
    subtitle: "Snapshots, dates, and little moments kept close to my heart",
    // You can edit any date or caption below anytime.
    items: [
      {
        tag: "Snapshot",
        date: "Memory I",
        title: "Looking effortlessly radiant",
        caption: "A favorite mirror moment—every detail about you takes my breath away.",
        img: "assets/memories/memory-1.jpg"
      },
      {
        tag: "Conversation",
        date: "Memory II",
        title: "A message I’ll always keep",
        caption: "Words I will never forget—knowing you choose me for who I am means everything to me.",
        img: "assets/memories/conversation-1.png",
        fit: "contain"
      },
      {
        tag: "Together",
        date: "Memory III",
        title: "Little moments on the road",
        caption: "Even ordinary rides feel special when you’re right there with me.",
        img: "assets/memories/memory-2.jpg"
      },
      {
        tag: "Us",
        date: "Memory IV",
        title: "Right beside you",
        caption: "Cozy hoodies, matching quiet energy, and nowhere else I’d rather be.",
        img: "assets/memories/memory-3.jpg"
      },
      {
        tag: "Video Call",
        date: "Memory V",
        title: "Across the screen",
        caption: "Even from afar, seeing your face on my screen makes everything feel lighter.",
        img: "assets/memories/memory-4.jpg"
      },
      {
        tag: "Snapshot",
        date: "Memory VI",
        title: "Walking side by side",
        caption: "Another day out together that I’ll always keep tucked in my heart.",
        img: "assets/memories/memory-5.jpg"
      }
    ]
  },

  /* ---------- Chapter 5: Open When... Secret Letters ---------- */
  openWhen: {
    eyebrow: "Chapter V · Whenever You Need Me",
    title: "Open When...",
    subtitle: "Five little envelopes waiting for the moments we’re apart",
    envelopes: [
      {
        id: "sad",
        prompt: "Open when you're sad.",
        salutation: "My sweet love,",
        body: "Take a deep breath and let your shoulders drop. You don’t have to carry everything on your own or pretend to be okay right now. Whatever made today heavy, I’m right here in your corner—always ready to listen, hold you, and remind you how deeply loved you are.",
        closing: "I’ve always got you ♡"
      },
      {
        id: "miss",
        prompt: "Open when you miss me.",
        salutation: "Hey, my heart,",
        body: "If you opened this, chances are I’m missing you right at the exact same second. Close your eyes for a moment and remember my hand in yours. Distance and hours are temporary, and every single one of them is bringing me closer to seeing your face again.",
        closing: "Counting the moments until I see you ♡"
      },
      {
        id: "reassurance",
        prompt: "Open when you need reassurance.",
        salutation: "To the girl I chose,",
        body: "Let me say this clearly so there isn’t a single doubt in your mind: you are more than enough, just as you are. My feelings for you don’t waver on hard days. You are my favorite person, my peace, and the one I want beside me through every season.",
        closing: "Always choosing you ♡"
      },
      {
        id: "hug",
        prompt: "Open when you need a hug.",
        salutation: "Come here, baby,",
        body: "Imagine my arms wrapped tightly around you right now—the kind of warm, quiet hug where the rest of the world fades out and you don’t have to rush or say a word. Stay here as long as you need. Whenever we’re next together, claim this hug in person.",
        closing: "Sending you the warmest embrace ♡"
      },
      {
        id: "sleep",
        prompt: "Open when you can't sleep.",
        salutation: "My sleepyhead,",
        body: "Let tonight’s thoughts rest until tomorrow. Nothing needs to be solved at this hour. Picture a quiet night sky, soft music, and me reminding you how proud I am of you today. Close your eyes, breathe slowly, and let yourself drift into peaceful sleep.",
        closing: "Sweet dreams, my love ♡"
      }
    ]
  },

  /* ---------- Chapter 6: The Jar Full of Love (20+ Editable Notes) ---------- */
  jar: {
    eyebrow: "Chapter VI · Little Reasons",
    title: "The Jar Full of Love",
    subtitle: "Tap the glass jar to pull out a folded reason why I love you",
    notes: [
      "I love the way you make me smile without even trying.",
      "I love how your voice instantly calms my entire day.",
      "I love the softness and kindness in the way you care.",
      "I love the way your eyes light up when you talk about something you love.",
      "I love how safe and understood I feel whenever I’m with you.",
      "I love your laugh—especially the one you try to hold back.",
      "I love how you notice tiny details that everyone else misses.",
      "I love the strength you carry even on days you feel tired.",
      "I love how every ordinary errand feels like a little adventure with you.",
      "I love the warmth you bring into every room you walk into.",
      "I love that I can be completely myself around you without any filter.",
      "I love the way you look at me when we share an inside joke.",
      "I love how thoughtful you are with the people you care about.",
      "I love the peace I feel just sitting beside you in silence.",
      "I love how you inspire me to grow into the best version of myself.",
      "I love every late-night conversation where time disappears.",
      "I love how comforting your presence is when life feels loud.",
      "I love the gentle way you turn hard days into softer ones.",
      "I love how uniquely, wonderfully you—there is nobody else like you.",
      "I love that out of all the people in the world, my heart chose you."
    ]
  },

  /* ---------- Chapter 7: Our Future Together ---------- */
  future: {
    eyebrow: "Chapter VII · Ahead Of Us",
    title: "Our Future Together",
    subtitle: "All the little and big moments I can’t wait to live with you",
    milestones: [
      {
        icon: "sunset",
        title: "Watching sunsets together",
        text: "Slow evenings with nowhere to rush, watching the sky turn gold and rose side by side."
      },
      {
        icon: "travel",
        title: "Traveling somewhere beautiful",
        text: "New streets, late-night walks, getting a little lost, and collecting stories only we know."
      },
      {
        icon: "memories",
        title: "Making unforgettable memories",
        text: "Turning quiet weekends and spontaneous plans into days we’ll talk about for years."
      },
      {
        icon: "laugh",
        title: "Laughing over the smallest things",
        text: "Silly jokes in the kitchen, shared glances across the room, and joy in simple moments."
      },
      {
        icon: "dreams",
        title: "Supporting each other's dreams",
        text: "Cheering the loudest for your wins and standing steady beside you through every step."
      },
      {
        icon: "grow",
        title: "Growing together",
        text: "Learning, softening, building a life full of patience, respect, warmth, and love."
      }
    ]
  },

  /* ---------- Chapter 8: The Final Surprise ---------- */
  final: {
    eyebrow: "Chapter VIII · Forever",
    loopLine: "If my love had a shape, it would have no ending.",
    buttonText: "One last thing, my love...",
    secretMessage:
      "I don't know what the future holds, but I know that I want to keep choosing you, loving you, supporting you, and making you smile. Thank you for being one of the most beautiful parts of my life. You have a place in my heart that nobody could ever replace.",
    closing: "Forever yours. ❤️"
  }
};
