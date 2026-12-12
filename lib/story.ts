/**
 * VIP HELL — "The Hotel That Remembers Everyone"
 *
 * A scroll-driven short story. No choices, no quizzes, no buttons that ask
 * the reader to solve anything. The only interaction is physical: hold the
 * light, and the light holds you back.
 *
 * All copy is fiction. No real people, no real events.
 */

export type Act = {
  id: string;
  image: string;
  /** Small label in the corner of the frame. */
  mark: string;
  /** Large passage. Rendered line by line in empty space. */
  lines: string[];
  /** Optional gate: the reader must hold to keep the scene alive. */
  hold?: {
    label: string;
    seconds: number;
    whileHolding: string;
    onComplete: string;
    onRelease: string;
  };
  /** Short line under the frame in the Telegram bot. */
  caption: string;
  /** Deliberately off-balance framing: where the eye is pushed. */
  focus?: string;
  /** 0.3 – 0.7; how much of the room survives the darkness. */
  light?: number;
};

export const ACTS: Act[] = [
  {
    id: "arrival",
    image: "/images/atmo-door.jpg",
    focus: "72% 58%",
    light: 0.46,
    mark: "03:12 · arrivals",
    lines: [
      "You did not book a room.",
      "You do not remember turning off the road.",
      "But there is a light under the door, and it is the only light in the whole street, so you go in.",
    ],
    caption:
      "You did not book a room. You do not remember turning off the road.\n\nBut there is a light under the door, and it is the only light in the whole street, so you go in.",
  },
  {
    id: "book",
    image: "/images/atmo-window.jpg",
    focus: "30% 40%",
    light: 0.52,
    mark: "03:19 · the desk",
    lines: [
      "The clerk does not look up.",
      "\"Name.\"",
      "You give it. He turns the pages, forwards, then back. Twice. Three times.",
      "\"I'm sorry,\" he says, and he means it. \"You are not in the book. The hotel remembers everyone. It does not remember you.\"",
    ],
    caption:
      "The clerk does not look up. \"Name.\"\n\nHe turns the pages, forwards, then back. Twice. Three times.\n\n\"I'm sorry. You are not in the book. The hotel remembers everyone. It does not remember you.\"",
  },
  {
    id: "corridor",
    image: "/images/atmo-corridor.jpg",
    focus: "20% 50%",
    light: 0.44,
    mark: "03:26 · floor four",
    lines: [
      "He gives you a key anyway. He should not have.",
      "The corridor has no windows. The only light is one lamp, and it is already getting tired.",
      "You understand something the moment you see it: this light does not simply burn.",
      "It burns because someone is paying attention.",
    ],
    hold: {
      label: "Hold to keep the light",
      seconds: 4.5,
      whileHolding: "It steadies. Something down the corridor stops moving.",
      onComplete: "You held on. The lamp remembered you for it, and so did whatever is in the dark.",
      onRelease: "The light sinks. In the dark at the end of the corridor, something takes one step closer.",
    },
    caption:
      "The corridor has no windows. One lamp, already getting tired.\n\nYou understand: this light does not simply burn. It burns because someone is paying attention.",
  },
  {
    id: "boy",
    image: "/images/atmo-bed.jpg",
    focus: "82% 62%",
    light: 0.48,
    mark: "04:03 · room 404",
    lines: [
      "The door was already open. The bed has not been slept in for twenty-four years.",
      "A boy sits on the floor with his back to you, folding a paper boat. Over and over. As if the first nine hundred were not good enough.",
      "\"Are you here for me?\" he asks. \"Nobody is ever here for me.\"",
      "You do not answer, because he is not the one who has been forgotten tonight.",
    ],
    caption:
      "\"Are you here for me?\" he asks. \"Nobody is ever here for me.\"\n\nHe keeps folding his paper boat. He does not turn around.",
  },
  {
    id: "hall",
    image: "/images/atmo-hall.jpg",
    focus: "68% 38%",
    light: 0.4,
    mark: "04:40 · the hall",
    lines: [
      "Downstairs, dinner is served. Every table full. Every chair has a name card.",
      "You walk the length of the room, reading them. You do not find yours.",
      "Nobody looks up. Not because they hate you. Because to them, you are not there.",
      "This is the quiet part of the night: not being hated. Not being seen at all.",
    ],
    caption:
      "Every table is full. Every chair has a name card.\n\nYou walk the length of the room, reading them. You do not find yours.\n\nNobody looks up. Not because they hate you. Because to them, you are not there.",
  },
  {
    id: "mirror",
    image: "/images/atmo-mirror.jpg",
    focus: "24% 44%",
    light: 0.5,
    mark: "05:11 · the mirror",
    lines: [
      "The mirror at the end of the hall is so dark it looks painted.",
      "Still — someone is standing in it.",
      "You lean closer. It leans closer. It is your face, almost. It is the face you would have if nobody had ever said your name out loud.",
      "You have been holding your breath for a while now. That is the only reason you notice.",
    ],
    hold: {
      label: "Hold to look at it",
      seconds: 5,
      whileHolding: "The reflection steadies. It is waiting for you to stop being afraid of it.",
      onComplete: "You looked. It did not look away first. Something in your chest unclenches.",
      onRelease: "The glass goes black. The corridor gets longer. You can hear the rain again.",
    },
    caption:
      "The mirror is so dark it looks painted. Still — someone is standing in it.\n\nIt is the face you would have if nobody had ever said your name out loud.",
  },
  {
    id: "gift",
    image: "/images/atmo-door.jpg",
    focus: "72% 58%",
    light: 0.46,
    mark: "05:44 · the boat",
    lines: [
      "The boy is standing in the doorway. He has stopped folding.",
      "\"I know your name,\" he says. \"I've been writing it on the boats. Someone has to write it.\"",
      "He holds one out. There it is, in a child's handwriting, spelled exactly right.",
      "\"You don't have to stay,\" he says. \"But you can. I'll remember you either way.\"",
    ],
    caption:
      "\"I know your name,\" he says. \"I've been writing it on the boats. Someone has to write it.\"\n\nHe holds one out. There it is, spelled exactly right.",
  },
  {
    id: "dawn",
    image: "/images/dawn.jpg",
    focus: "40% 60%",
    light: 0.55,
    mark: "05:58 · dawn",
    lines: [
      "The window goes grey. The lamps turn themselves off, one by one, the way a house settles.",
      "At the desk, the clerk is closing the guest book.",
      "On the last page, in a child's handwriting, is the only entry from tonight.",
    ],
    caption:
      "The window goes grey. The lamps turn themselves off, one by one.\n\nOn the last page of the guest book, the only entry from tonight.",
  },
];

/* ------------------------------------------------------------------ */
/* Two endings: what the night heard from you.                        */
/* ------------------------------------------------------------------ */

export type Ending = {
  key: "held" | "letgo";
  title: string;
  subtitle: string;
  body: string[];
  signoff: string;
};

export const ENDINGS: Record<"held" | "letgo", Ending> = {
  held: {
    key: "held",
    title: "The One Who Stayed",
    subtitle: "you keep things alive by paying attention to them",
    body: [
      "Twice tonight the light almost went out, and twice you kept it on with nothing but your own patience. Nobody asked you to. Nobody was watching.",
      "That is who you are. The one who stays in the conversation a minute longer, the one who notices when a room has gone quiet in the wrong way, the one who remembers the names of people who are used to being forgotten.",
      "It is not a soft thing. It is the hardest thing there is, and it is quietly how people survive each other.",
      "The hotel will not remember you. It does not need to. There is a boy who wrote your name on a paper boat, and that will do.",
    ],
    signoff: "— the guest book, last page",
  },
  letgo: {
    key: "letgo",
    title: "The One Who Let Go",
    subtitle: "you have learned to loosen your grip before anything can be taken from you",
    body: [
      "You let the light fall, and the corridor got longer, and you did not chase it. You have done this before, with other rooms, other people.",
      "Nobody taught you to do that. You learned it the way everyone learns it — by holding something once, and having it go out in your hands anyway.",
      "Here is what the night wants to tell you, and it will only say it once: letting go is a skill, not a verdict.",
      "The boy wrote your name down anyway. The boat is still on the desk. It is not too late to pick it up.",
    ],
    signoff: "— the lamp in the corridor, half asleep",
  },
};

export function pickEnding(holdSeconds: number, releases: number, completed: number): Ending {
  // Two holds exist in the night. Finishing both is the only thing that counts —
  // a high total that was paid for in failed attempts is not the same as staying.
  const stayed = completed >= 2 && releases <= 2;
  return stayed ? ENDINGS.held : ENDINGS.letgo;
}

/** Telegram bot openings — short, one image, no buttons to solve. */
export const BOT_WHISPERS: { title: string; text: string }[] = [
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
    text: "I searched for \"the scariest video.\" One result: uploaded eleven years ago, zero views. I opened it — a dark room, someone breathing slowly. After six minutes, a voice said: \"Finally.\" The next day it recommended the video again. This time the upload date was today.",
  },
  {
    title: "Thin Walls",
    text: "My neighbour knocks on the wall every evening: three times, slowly. One night I knocked back: three times. In the morning they told me he had left on a long trip, that his flat had been empty for four months. That evening the knocking came again. This time only twice — and someone answered it with me.",
  },
];
