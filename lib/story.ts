/**
 * VIP HELL — "The Boy in 404"
 * A short emotional horror story told in photographs.
 * Shared by the Telegram bot and the mini app. All copy is English.
 * Everything here is fiction. No real people, no real events.
 */

export type Tone = "mercy" | "guilt" | "escape" | "truth";

export const TONES: Tone[] = ["mercy", "guilt", "escape", "truth"];
export type Scores = Record<Tone, number>;
export const EMPTY_SCORES: Scores = { mercy: 0, guilt: 0, escape: 0, truth: 0 };

export type Choice = {
  id: string;
  label: string;
  /** What the hotel whispers back, a beat later. */
  whisper: string;
  adds: Partial<Scores>;
};

export type Chapter = {
  id: string;
  number: number;
  image: string;
  kicker: string;
  title: string;
  lines: string[];
  /** Optional emotional decision. Without it the reader just continues. */
  choices?: Choice[];
  /** A single line under the photo in the bot, kept short for captions. */
  caption: string;
};

export const CHAPTERS: Chapter[] = [
  {
    id: "checkin",
    number: 1,
    image: "/images/gate.jpg",
    kicker: "03:12 · the last guest",
    title: "You shouldn't have stopped",
    lines: [
      "The hotel was not on the map. It appeared between one street and the next.",
      "The doors were open. The lights were on. Nobody was inside.",
      "At the desk, an old woman was writing names into a guest book.",
      "Your name was already there. So was another one. It had been crossed out, twice, both times with a shaking hand.",
    ],
    choices: [
      {
        id: "ask",
        label: "\"Whose name did you cross out?\"",
        whisper: "She did not look up. \"The boy from 404. He has been waiting since 1998.\"",
        adds: { mercy: 2, truth: 1 },
      },
      {
        id: "silent",
        label: "Say nothing. Sign under his name",
        whisper: "The ink moved on its own. It wrote: thank you for coming back.",
        adds: { guilt: 2 },
      },
    ],
    caption:
      "03:12. The hotel was not on the map.\n\nAt the desk, an old woman was writing names into a guest book. Your name was already there — and so was another one, crossed out twice.",
  },
  {
    id: "corridor",
    number: 2,
    image: "/images/corridor.jpg",
    kicker: "03:26 · floor four",
    title: "One door is open",
    lines: [
      "The elevator went up without being asked. The fourth floor smelled of rain and old paper.",
      "Every door in the corridor was shut. Except one.",
      "404.",
      "Inside, a small lamp was burning. Someone had been keeping it on for a very long time.",
    ],
    caption:
      "The elevator went up without being asked.\n\nEvery door on the fourth floor was shut. Except one: 404.\n\nInside, a small lamp was burning. Someone had kept it on for a very long time.",
  },
  {
    id: "boat",
    number: 3,
    image: "/images/boy.jpg",
    kicker: "03:41 · the boy",
    title: "He is folding a paper boat",
    lines: [
      "He sat on the edge of the bed with his back to the door, folding a paper boat, over and over, as if the first nine hundred had not been good enough.",
      "He was small. Maybe seven. His shoes were missing.",
      "\"You're not my mother,\" he said, without turning around.",
      "\"She said she'd come at dawn. Dawn is taking so long.\"",
    ],
    choices: [
      {
        id: "promise",
        label: "\"I'll take the boat to her.\"",
        whisper: "For the first time, he turned. He had his mother's eyes and they were very tired.",
        adds: { mercy: 3 },
      },
      {
        id: "truth",
        label: "\"There is no dawn here.\"",
        whisper: "He kept folding. \"I know,\" he said quietly. \"But she doesn't.\"",
        adds: { truth: 3 },
      },
    ],
    caption:
      "He sat on the edge of the bed, folding a paper boat, over and over, as if the first nine hundred had not been good enough.\n\n\"You're not my mother. She said she'd come at dawn.\"\n\n\"Dawn is taking so long.\"",
  },
  {
    id: "photograph",
    number: 4,
    image: "/images/family.jpg",
    kicker: "04:03 · the photograph",
    title: "One of you was erased",
    lines: [
      "A photograph was pinned to the wall, burnt at one corner.",
      "Two children stood in front of the gate of this hotel. The older one was smiling and holding a paper boat.",
      "The younger one had been smeared away. Not cut. Not torn. Smeared, as though someone rubbed the image with a thumb until the memory gave up.",
      "On the back, in a child's handwriting: don't forget me.",
    ],
    caption:
      "A photograph burnt at one corner. Two children in front of this gate.\n\nThe younger one had been smeared away — not cut, not torn. Erased, as though someone rubbed the image until the memory gave up.\n\nOn the back: don't forget me.",
  },
  {
    id: "shoe",
    number: 5,
    image: "/images/shoe.jpg",
    kicker: "04:20 · under the bed",
    title: "One shoe. Never two",
    lines: [
      "The shoe was under the bed, half-buried in dust, small enough to fit in one hand.",
      "The corridor was quiet. The lamp flickered, then steadied, like a person deciding whether to be brave.",
      "The boy had not moved. He was waiting for you to say something.",
    ],
    choices: [
      {
        id: "keep",
        label: "Pick the shoe up and put it in your pocket",
        whisper: "It was warm. It should not have been warm.",
        adds: { mercy: 2, guilt: 1 },
      },
      {
        id: "leave",
        label: "Leave it where it is. It isn't yours",
        whisper: "Behind you, the folding stopped. Then started again, slower.",
        adds: { escape: 3 },
      },
    ],
    caption:
      "The shoe was under the bed, half-buried in dust, small enough to fit in one hand.\n\nBehind you, the boy was folding his paper boat, waiting for you to say something.",
  },
  {
    id: "note",
    number: 6,
    image: "/images/note.jpg",
    kicker: "04:38 · the letter",
    title: "It was never sent",
    lines: [
      "On the desk: a letter, water-stained, the pencil almost gone.",
      "\"Mama. The man at the desk said you were coming. I waited by the window. I made you a boat. I am not scared, I am just cold.\"",
      "The rest had been rubbed away by a thumb, the same thumb that erased the photograph.",
      "\"If you get this, do not come here.\"",
    ],
    caption:
      "On the desk: a letter, water-stained, the pencil almost gone.\n\n\"Mama. The man at the desk said you were coming. I waited by the window. I made you a boat. I am not scared, I am just cold.\"\n\n\"If you get this, do not come here.\"",
  },
  {
    id: "glass",
    number: 7,
    image: "/images/hands.jpg",
    kicker: "04:51 · the door",
    title: "Two small hands",
    lines: [
      "The bathroom door was locked from the outside. Someone had locked it, a long time ago, and never come back.",
      "Through the frosted glass: two small hands, pressed flat.",
      "They were not tapping. They were not scratching. They were only resting there, the way a child rests against a window when the waiting has gone on too long.",
      "You had one choice left. And it was not about the boy at all.",
    ],
    choices: [
      {
        id: "open",
        label: "Unlock the door",
        whisper: "The glass went cold under your hand. On the other side, something let go, and finally breathed.",
        adds: { mercy: 3, truth: 1 },
      },
      {
        id: "listen",
        label: "Put your hand against his and stay",
        whisper: "Neither of you spoke. It was the longest kindness in the building.",
        adds: { truth: 3, guilt: 1 },
      },
      {
        id: "go",
        label: "Walk away. Leave the corridor behind",
        whisper: "The lamp behind you went out. Somewhere in the dark, the folding started again.",
        adds: { escape: 3 },
      },
    ],
    caption:
      "The bathroom door was locked from the outside, a long time ago.\n\nThrough the frosted glass: two small hands, pressed flat. Not tapping. Not scratching. Only resting, the way a child rests against a window when the waiting has gone on too long.",
  },
  {
    id: "dawn",
    number: 8,
    image: "/images/dawn.jpg",
    kicker: "05:58 · dawn, almost",
    title: "The guest book is open",
    lines: [
      "The lobby was grey with first light. The desk was empty. The lamp had been turned off.",
      "The guest book lay open. Your name was there. Under it, fresh ink:",
      "\"Thank you for not forgetting me. Nobody ever reads 404.\"",
      "Outside, the street appeared between one building and the next, exactly where it should be.",
      "You could leave. The hotel would not stop you. That was never the hard part.",
    ],
    choices: [
      {
        id: "write",
        label: "Write your name under his",
        whisper: "The ink was still wet. Somewhere upstairs, a paper boat floated on the carpet.",
        adds: { mercy: 2, truth: 2 },
      },
      {
        id: "leave",
        label: "Step outside and never look back",
        whisper: "The door closed softly behind you, the way a house does when it is sorry.",
        adds: { escape: 3 },
      },
    ],
    caption:
      "The lobby was grey with first light. The lamp had been turned off.\n\nThe guest book lay open. Under your name, fresh ink:\n\n\"Thank you for not forgetting me. Nobody ever reads 404.\"",
  },
];

/* ---------------------------------------------------------------- */
/* Endings — written as letters, not as verdicts.                    */
/* ---------------------------------------------------------------- */

export type Ending = {
  key: Tone;
  number: string;
  title: string;
  subtitle: string;
  body: string[];
  signoff: string;
  image: string;
};

export const ENDINGS: Ending[] = [
  {
    key: "mercy",
    number: "404 · M",
    title: "The One Who Opened",
    subtitle: "you are the reason a locked room is only locked until someone arrives",
    body: [
      "You opened the door. That is all. You did not bring him back and you could not have, no matter what the hotel promised you at 3 a.m.",
      "But he was not alone at the end, and that is not a small thing. It is the only thing.",
      "People will tell you that you feel too much — that you take other people's weather into your own house and sit with it. They mean it as a warning. It has never been a warning. It is the whole point of you.",
      "The hotel has no room for you. It checked. You keep giving your key away.",
    ],
    signoff: "— the boy in 404, one last time",
    image: "/images/hands.jpg",
  },
  {
    key: "truth",
    number: "404 · T",
    title: "The One Who Stayed",
    subtitle: "you would rather sit in the dark with someone than promise them light",
    body: [
      "You did not lie to him. Not once. When he said dawn was taking so long, you told him the truth, and then you stayed anyway.",
      "That is rarer than kindness. Kindness is easy in the morning. Honesty is difficult at four in the morning, in a building that is lying to you.",
      "You will spend your life being the person others call when they cannot be comforted — only accompanied. Do not mistake that for a lesser role.",
      "The lamp is off now. The corridor is quiet. And for the first time since 1998, nobody in this building is waiting alone.",
    ],
    signoff: "— the desk clerk, who has been here longer than the building",
    image: "/images/corridor.jpg",
  },
  {
    key: "guilt",
    number: "404 · G",
    title: "The One Who Signed",
    subtitle: "you carry things that were never handed to you",
    body: [
      "You signed under his name without asking why it was crossed out. You already knew. You always know, before anyone tells you.",
      "You have been apologising for years to people who never accused you. You keep a list of small failures nobody else remembers.",
      "The hotel is full of guests like you. We give them the softest beds, and they lie awake anyway.",
      "Put the list down. Not because it is nothing — because it is not yours. He would tell you so, if you let him.",
    ],
    signoff: "— the old woman at the desk",
    image: "/images/note.jpg",
  },
  {
    key: "escape",
    number: "404 · E",
    title: "The One Who Left",
    subtitle: "you have survived everything, and you are so tired of surviving",
    body: [
      "You walked away from the corridor, the shoe, the boat, the hands behind the glass. You did not look back. You have practice.",
      "Leaving is not cruelty. Sometimes it is the only honest thing a person has left in the tank at 5 a.m.",
      "But the hotel wants you to know one thing before it lets you go, and it will not repeat it:",
      "The door you keep walking past is not his. It is yours. And it does not need to be kicked in — only touched, once, by somebody who is not afraid of what is behind it.",
    ],
    signoff: "— the lamp in room 404, turned off, finally",
    image: "/images/dawn.jpg",
  },
];

export function pickEnding(scores: Scores): Ending {
  let best: Tone = "mercy";
  let bestScore = -1;
  for (const key of TONES) {
    const value = scores[key] ?? 0;
    if (value > bestScore) {
      bestScore = value;
      best = key;
    }
  }
  return ENDINGS.find((e) => e.key === best) ?? ENDINGS[0];
}

/** Compact, URL-safe score encoding for callback_data: m2g0e1t0 */
export function encodeScores(scores: Scores): string {
  return TONES.map((t) => `${t[0]}${Math.min(99, Math.max(0, scores[t] ?? 0))}`).join("");
}

export function decodeScores(encoded: string): Scores {
  const scores: Scores = { ...EMPTY_SCORES };
  const matched = encoded.match(/[mget]\d{1,2}/g) ?? [];
  for (const chunk of matched) {
    const tone = chunk[0];
    const value = Number(chunk.slice(1));
    if (tone === "m") scores.mercy += value;
    if (tone === "g") scores.guilt += value;
    if (tone === "e") scores.escape += value;
    if (tone === "t") scores.truth += value;
  }
  return scores;
}

export function applyChoice(scores: Scores, adds: Partial<Scores>): Scores {
  const next = { ...scores };
  for (const [key, value] of Object.entries(adds) as [Tone, number][]) {
    next[key] = (next[key] ?? 0) + value;
  }
  return next;
}

export function endingText(ending: Ending): string {
  return [
    `VIP HELL — ${ending.number}`,
    ending.title,
    ending.subtitle,
    "",
    ...ending.body,
    "",
    ending.signoff,
    "",
    "t.me/viphellbot",
  ].join("\n");
}

/* ---------------------------------------------------------------- */
/* The bot's opening beat — short, unnerving, no buttons needed.    */
/* ---------------------------------------------------------------- */

export const OPENING_BEATS: string[] = [
  "Do not read this at night.",
  "In 1998, a boy checked into room 404 with his mother.\n\nHe never checked out.",
  "The hotel was demolished in 2004. The rooms are still there.",
  "At 03:12, its doors open for exactly one guest.",
];

export const WHISPERS: { title: string; text: string }[] = [
  {
    title: "The Light Under the Door",
    text: "At night you saw light under the door. You sat up to look — nothing. You lay back down. The light returned. The third time you almost laughed, because it was so strange: the light only appeared when you were lying down. It was waiting for you to get comfortable.",
  },
  {
    title: "My Mother's Voice",
    text: "My phone rang. It was my mother. \"Are you home?\" — \"Yes.\" — \"Don't open the door, I just arrived.\" The doorbell rang. To be safe I called the number again. My mother answered: \"I'm at home, son. Who is this?\"",
  },
  {
    title: "Recommended For You",
    text: "I searched for \"the scariest video.\" One result: uploaded eleven years ago, zero views. I opened it — a dark room, someone breathing slowly. After six minutes, a voice said: \"Finally.\" The next day it recommended the video to me again. This time the upload date was today.",
  },
  {
    title: "The Mirror Delay",
    text: "I brush my teeth in front of the mirror. One day the reflection was late — only half a second. I stopped brushing; it kept going. Now I test it every morning: who lags behind. Today it lifted its head before I did, and I did not correct it.",
  },
  {
    title: "Thin Walls",
    text: "My neighbour knocks on the wall every evening: three times, slowly. One night I knocked back: three times. In the morning they told me he had left on a long trip, that his flat had been empty for four months. That evening the knocking came again. This time only twice — and someone answered it with me.",
  },
];
