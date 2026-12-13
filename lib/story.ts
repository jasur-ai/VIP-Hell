/**
 * VIP HELL — "One Night"
 *
 * The hotel grants one wish a night and takes something in return.
 *
 * This is a night of small actions under a clock: hold a lamp that is dying,
 * knock back at what knocks, say a spell you were never taught, take the boat
 * before the light goes. Miss, and it gets one step closer.
 *
 * Every line is short enough to read in a glance. All copy is fiction.
 */

export type Action =
  /** Press and hold. Release early and it slips. */
  | {
      kind: "hold";
      seconds: number;
      label: string;
      holding: string;
      done: string;
      missed: string;
    }
  /** Knock back, fast, before the countdown runs out. */
  | {
      kind: "knock";
      taps: number;
      seconds: number;
      label: string;
      done: string;
      missed: string;
    }
  /** One wish, typed. The hotel hears it. */
  | { kind: "wish"; label: string }
  /** Hold while black words burn in, one at a time. */
  | {
      kind: "spell";
      words: string[];
      seconds: number;
      label: string;
      done: string;
      missed: string;
    }
  /** Take it before the countdown closes. */
  | {
      kind: "take";
      seconds: number;
      label: string;
      done: string;
      missed: string;
    };

export type Frame = {
  id: string;
  image: string;
  mark?: string;
  /** One line. `{wish}` is replaced with what the guest asked for. */
  caption: string;
  /** Seconds a caption stays when there is no action. */
  dwell?: number;
  action?: Action;
};

export const FRAMES: Frame[] = [
  {
    id: "street",
    image: "/images/atmo-door.jpg",
    mark: "03:12",
    caption: "Every window is dark.\nExcept one.",
    dwell: 3,
  },
  {
    id: "desk",
    image: "/images/dawn.jpg",
    mark: "03:16",
    caption: "The guest book is open.\nYour name is not in it.",
    dwell: 3.2,
  },
  {
    id: "wish",
    image: "/images/atmo-window.jpg",
    mark: "03:18",
    caption: "The hotel grants one wish a night.",
    action: { kind: "wish", label: "Write it" },
  },
  {
    id: "heard",
    image: "/images/atmo-window.jpg",
    mark: "03:19",
    caption: "You wished for {wish}.\nIt heard you.",
    dwell: 3.2,
  },
  {
    id: "key",
    image: "/images/atmo-door.jpg",
    mark: "03:22",
    caption: "\u201cRoom 404.\u201d\nHe does not say which floor.",
    dwell: 2.8,
  },
  {
    id: "corridor",
    image: "/images/corridor.jpg",
    mark: "03:26",
    caption: "One lamp. Already tired.",
    action: {
      kind: "hold",
      seconds: 5,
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
    caption: "A boy sits on the floor, folding paper.",
    dwell: 3,
  },
  {
    id: "knock",
    image: "/images/atmo-door.jpg",
    mark: "04:11",
    caption: "Something knocks. From inside the wall.",
    action: {
      kind: "knock",
      taps: 14,
      seconds: 6,
      label: "Knock back",
      done: "It stops. It knows you are awake now.",
      missed: "You were too slow. It counted that.",
    },
  },
  {
    id: "hall",
    image: "/images/viproom.jpg",
    mark: "04:40",
    caption: "Downstairs, every chair is full.\nEvery card has a name.",
    dwell: 3.2,
  },
  {
    id: "names",
    image: "/images/atmo-hall.jpg",
    mark: "04:44",
    caption: "Yours is not there.\nYet.",
    dwell: 2.6,
  },
  {
    id: "spell",
    image: "/images/mirror.jpg",
    mark: "05:11",
    caption: "The mirror is painted over.\nSay it anyway.",
    action: {
      kind: "spell",
      words: ["NOT", "MY", "NAME"],
      seconds: 6,
      label: "Hold and say it",
      done: "It worked. The glass is only glass.",
      missed: "You stopped. It finished the sentence for you.",
    },
  },
  {
    id: "boat",
    image: "/images/boy.jpg",
    mark: "05:44",
    caption: "A paper boat.\nYour name, spelled exactly right.",
    dwell: 3.2,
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
      done: "You took it. The corridor lets you through.",
      missed: "The lamp went out with your hand still open.",
    },
  },
  {
    id: "dawn",
    image: "/images/dawn.jpg",
    mark: "06:00",
    caption: "The windows go grey.",
    dwell: 2.6,
  },
  {
    id: "book",
    image: "/images/atmo-hall.jpg",
    mark: "06:01",
    caption: "One new line in the book.\nA child's handwriting.",
    dwell: 3.4,
  },
];

export type Ending = {
  key: "whole" | "owed" | "kept";
  label: string;
  headline: string;
  body: string[];
  signoff: string;
};

export const ENDINGS: Record<Ending["key"], Ending> = {
  whole: {
    key: "whole",
    label: "You walked out whole",
    headline: "Nothing followed you.",
    body: [
      "The street was only a street. The wish stayed where you left it.",
      "You will check the guest book once, years from now, and find the page missing.",
    ],
    signoff: "\u2014 the last page, unsigned",
  },
  owed: {
    key: "owed",
    label: "You are owed something",
    headline: "It kept the wish.",
    body: [
      "The hotel does not lose things. It keeps them until they are useful.",
      "One night it will hand it back, very small and very warm, and you will already have said thank you.",
    ],
    signoff: "\u2014 the lamp, half asleep",
  },
  kept: {
    key: "kept",
    label: "You are in the book",
    headline: "Spelled exactly right.",
    body: [
      "In a child's handwriting, on a page that was blank when you arrived.",
      "The next guest will read your name and think it is a story.",
    ],
    signoff: "\u2014 room 404, still occupied",
  },
};

/** presence = how many times the night got closer. */
export function pickEnding(presence: number): Ending {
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
