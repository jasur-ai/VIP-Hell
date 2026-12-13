/**
 * VIP HELL — "One Night"
 *
 * The hotel grants one wish a night and takes something in return.
 *
 * Structure:
 *   - The whole night is on a single countdown. It is always on screen, always
 *     running. Actions burn it. When it reaches zero the night ends with you
 *     inside it.
 *   - Between the actions are rituals: three of them, each a set-piece where
 *     the game stops and something older takes over.
 *   - Twice the frame is cut: hard zoom, hard sound, no warning.
 *
 * Every line is short enough to read in a glance. All copy is fiction.
 */

export type Action =
  | {
      kind: "hold";
      seconds: number;
      label: string;
      holding: string;
      done: string;
      missed: string;
    }
  | {
      kind: "knock";
      taps: number;
      seconds: number;
      label: string;
      holding: string;
      done: string;
      missed: string;
    }
  /** Exactly N taps. More than that and the house takes notice. */
  | {
      kind: "count";
      taps: number;
      seconds: number;
      label: string;
      holding: string;
      done: string;
      missed: string;
    }
  | { kind: "wish"; label: string }
  | {
      kind: "spell";
      words: string[];
      seconds: number;
      label: string;
      holding: string;
      done: string;
      missed: string;
    }
  | {
      kind: "take";
      seconds: number;
      label: string;
      holding: string;
      done: string;
      missed: string;
    };

export type Frame = {
  id: string;
  image: string;
  mark?: string;
  caption: string;
  /** Seconds the caption holds when the frame has no action. */
  dwell?: number;
  /** A cut: hard zoom and a hit of sound the instant the frame arrives. */
  jolt?: boolean;
  action?: Action;
  /** A ritual push-in. The screen goes to ink while this plays. */
  ritual?: {
    title: string;
    lines: string[];
    seconds: number;
  };
};

/** The night. Whole. On the clock. */
export const NIGHT_SECONDS = 150;

export const FRAMES: Frame[] = [
  {
    id: "street",
    image: "/images/atmo-door.jpg",
    mark: "03:12",
    caption: "Every window is dark.\nExcept one.",
    dwell: 2.6,
  },
  {
    id: "desk",
    image: "/images/dawn.jpg",
    mark: "03:16",
    caption: "The guest book is open.\nYour name is not in it.",
    dwell: 3,
  },
  {
    id: "wish",
    image: "/images/atmo-window.jpg",
    mark: "03:18",
    caption: "The hotel grants one wish a night.\nWrite it. It cannot be taken back.",
    action: { kind: "wish", label: "Write it" },
  },
  {
    id: "heard",
    image: "/images/atmo-window.jpg",
    mark: "03:19",
    caption: "You wished for {wish}.\nSomething in the wall moved.",
    dwell: 2.8,
  },
  {
    id: "key",
    image: "/images/atmo-door.jpg",
    mark: "03:22",
    caption: "\u201cRoom 404.\u201d\nHe does not say which floor.",
    dwell: 2.4,
  },

  /* ---- ritual I ---- */
  {
    id: "rite-threshold",
    image: "/images/corridor.jpg",
    mark: "03:26",
    caption: "The door closes behind you.",
    ritual: {
      title: "The House Asks Three Things",
      lines: [
        "One.  Say your name inside your head.",
        "Two.  Do not say it out loud.",
        "Three.  Do not answer when it is said back.",
      ],
      seconds: 8.5,
    },
  },

  {
    id: "corridor",
    image: "/images/corridor.jpg",
    mark: "03:31",
    caption: "One lamp. Already tired.",
    action: {
      kind: "hold",
      seconds: 6,
      label: "Hold the light",
      holding: "It steadies. Something stops moving.",
      done: "It stays lit. It will remember that.",
      missed: "It drops. There is breathing behind you now.",
    },
  },
  {
    id: "room",
    image: "/images/atmo-bed.jpg",
    mark: "04:03",
    caption: "A boy sits on the floor, folding paper.\nHe does not look up.",
    jolt: true,
    dwell: 2.2,
  },
  {
    id: "knock",
    image: "/images/atmo-door.jpg",
    mark: "04:11",
    caption: "Something knocks. From inside the wall.",
    action: {
      kind: "knock",
      taps: 16,
      seconds: 7,
      label: "Knock back",
      holding: "Do not stop until it stops.",
      done: "It stops. It knows you are awake now.",
      missed: "You were too slow. It counted that.",
    },
  },
  {
    id: "hall",
    image: "/images/viproom.jpg",
    mark: "04:40",
    caption: "Every chair is full.\nEvery card has a name.",
    dwell: 3,
  },
  {
    id: "count",
    image: "/images/atmo-hall.jpg",
    mark: "04:44",
    caption: "Count the empty chairs.\nExactly.",
    action: {
      kind: "count",
      taps: 7,
      seconds: 8,
      label: "Count them",
      holding: "Seven. Not eight.",
      done: "Seven. You counted one too many and it noticed.",
      missed: "You lost count. It did not.",
    },
  },
  {
    id: "names",
    image: "/images/atmo-hall.jpg",
    mark: "04:47",
    caption: "Eight chairs.\nSeven names.",
    dwell: 2.4,
  },

  /* ---- ritual II ---- */
  {
    id: "rite-mirror",
    image: "/images/mirror.jpg",
    mark: "05:11",
    caption: "The mirror is painted over.",
    ritual: {
      title: "The Glass Remembers",
      lines: [
        "You wished for {wish}.",
        "It has been written on the inside of the glass.",
        "Say the words. Do not let go of them.",
      ],
      seconds: 9,
    },
  },

  {
    id: "spell",
    image: "/images/mirror.jpg",
    mark: "05:14",
    caption: "Hold until the words burn out.",
    action: {
      kind: "spell",
      words: ["NOT", "MY", "NAME", "NOT", "MY", "NAME"],
      seconds: 7,
      label: "Hold and say it",
      holding: "Do not let go.",
      done: "It worked. The glass is only glass.",
      missed: "You stopped. It finished the sentence for you.",
    },
  },
  {
    id: "boat",
    image: "/images/boy.jpg",
    mark: "05:44",
    caption: "A paper boat.\nYour name, spelled exactly right.",
    dwell: 2.6,
  },
  {
    id: "take",
    image: "/images/atmo-corridor.jpg",
    mark: "05:59",
    caption: "The light is going.\nTake it now.",
    action: {
      kind: "take",
      seconds: 4,
      label: "Take the boat",
      holding: "Now.",
      done: "You took it. The corridor lets you through.",
      missed: "The lamp went out with your hand still open.",
    },
  },
  {
    id: "close",
    image: "/images/boy.jpg",
    mark: "05:59",
    caption: "He is standing where you are standing.",
    jolt: true,
    dwell: 1.8,
  },

  /* ---- ritual III ---- */
  {
    id: "rite-book",
    image: "/images/dawn.jpg",
    mark: "06:00",
    caption: "The book is open at a blank page.",
    ritual: {
      title: "The Signing",
      lines: [
        "The house has kept your wish all night.",
        "It will give it back at the door.",
        "Only the name goes in the book.",
      ],
      seconds: 9.5,
    },
  },
  {
    id: "book",
    image: "/images/atmo-hall.jpg",
    mark: "06:01",
    caption: "One new line.\nA child's handwriting.",
    dwell: 3.4,
  },
];

export type Ending = {
  key: "whole" | "owed" | "kept";
  label: string;
  headline: string;
  body: string[];
  signoff: string;
  /** What the guest is told to do next. The night is not over. */
  rite: string;
};

export const ENDINGS: Record<Ending["key"], Ending> = {
  whole: {
    key: "whole",
    label: "Out, whole",
    headline: "Nothing followed you.",
    body: [
      "The street was only a street. The wish stayed where you left it.",
      "You will check the guest book once, years from now, and find the page missing.",
    ],
    signoff: "\u2014 the last page, unsigned",
    rite: "Send the hotel one word. It will know which one.",
  },
  owed: {
    key: "owed",
    label: "Owed",
    headline: "It kept the wish.",
    body: [
      "The hotel does not lose things. It keeps them until they are useful.",
      "One night it will hand it back, very small and very warm, and you will already have said thank you.",
    ],
    signoff: "\u2014 the lamp, half asleep",
    rite: "Ask it for the wish back. Type: give it back",
  },
  kept: {
    key: "kept",
    label: "Kept",
    headline: "Spelled exactly right.",
    body: [
      "In a child's handwriting, on a page that was blank when you arrived.",
      "The next guest will read your name and think it is a story.",
    ],
    signoff: "\u2014 room 404, still occupied",
    rite: "Tell the house your name. It is already in the book.",
  },
};

export function pickEnding(presence: number, ranOut: boolean): Ending {
  if (ranOut) return ENDINGS.kept;
  if (presence >= 3) return ENDINGS.kept;
  if (presence >= 1) return ENDINGS.owed;
  return ENDINGS.whole;
}

export const PRESENCE_MAX = 4;

/** Short fills for the bot. */
export const BOT_WHISPERS: { title: string; text: string }[] = [
  {
    title: "The Light Under the Door",
    text: "At night you saw light under the door. You sat up to look \u2014 nothing. You lay back down. The light returned. The third time you almost laughed: it only appeared when you were lying down. It was waiting for you to get comfortable.",
  },
  {
    title: "My Mother's Voice",
    text: "My phone rang. It was my mother. \u201cAre you home?\u201d \u2014 \u201cYes.\u201d \u2014 \u201cDon't open the door, I just arrived.\u201d The doorbell rang. I called again. My mother answered: \u201cI'm at home, son. Who is this?\u201d",
  },
  {
    title: "Thin Walls",
    text: "My neighbour knocks three times every evening, slowly. One night I knocked back. In the morning they told me his flat had been empty for four months. That evening it came again. Twice \u2014 and someone answered with me.",
  },
];
