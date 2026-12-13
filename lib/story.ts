/**
 * VIP HELL — "One Night"
 *
 * The picture leads. The words are a whisper under it.
 * Each moment is a full frame with one short caption that changes by itself.
 * Twice the lamp gets tired and the night waits for a finger to stay down.
 *
 * All copy is fiction. No real people, no real events.
 */

export type Beat = {
  id: string;
  /** One or two whisper-short captions. They advance on their own. */
  lines: string[];
  /** Full-frame background plate. */
  image: string;
  /** Small time label, e.g. "03:12". */
  mark?: string;
  /** Hold gate. The night does not move on until the finger stays down. */
  hold?: {
    seconds: number;
    label: string;
    whileHolding: string;
    done: string;
    slipped: string;
  };
};

export const BEATS: Beat[] = [
  {
    id: "street",
    image: "/images/atmo-door.jpg",
    mark: "03:12",
    lines: ["Every window is dark.", "Except one."],
  },
  {
    id: "desk",
    image: "/images/dawn.jpg",
    mark: "03:19",
    lines: ["A guest book, left open.", "Your name is not in it."],
  },
  {
    id: "key",
    image: "/images/atmo-window.jpg",
    mark: "03:22",
    lines: ["He gives you a key anyway.", "\u201cRoom 404.\u201d"],
  },
  {
    id: "corridor",
    image: "/images/corridor.jpg",
    mark: "03:26",
    lines: ["The lamp is already tired.", "It burns while someone watches."],
    hold: {
      seconds: 4.5,
      label: "Hold the light",
      whileHolding: "It steadies. Something stops moving.",
      done: "It stays lit. It will remember that.",
      slipped: "It sinks. One step closer, in the dark.",
    },
  },
  {
    id: "room",
    image: "/images/atmo-bed.jpg",
    mark: "04:03",
    lines: ["A boy sits on the floor, folding paper.", "\u201cAre you here for me?\u201d"],
  },
  {
    id: "hall",
    image: "/images/viproom.jpg",
    mark: "04:40",
    lines: ["Downstairs, every table is full.", "Every chair has a name card."],
  },
  {
    id: "names",
    image: "/images/atmo-hall.jpg",
    mark: "04:44",
    lines: ["Nobody looks up.", "You are not on the list."],
  },
  {
    id: "mirror",
    image: "/images/mirror.jpg",
    mark: "05:11",
    lines: ["The glass is so dark it looks painted.", "Still, someone is standing in it."],
    hold: {
      seconds: 5,
      label: "Hold to look",
      whileHolding: "It steadies. It is waiting for you to stop being afraid.",
      done: "You looked. It did not look away first.",
      slipped: "The glass goes black. The corridor gets longer.",
    },
  },
  {
    id: "boat",
    image: "/images/boy.jpg",
    mark: "05:44",
    lines: ["He holds out a paper boat.", "Your name, spelled exactly right."],
  },
  {
    id: "hand",
    image: "/images/atmo-corridor.jpg",
    mark: "05:47",
    lines: ["\u201cYou can stay.\u201d", "\u201cOr you can go.\u201d"],
  },
  {
    id: "dawn",
    image: "/images/dawn.jpg",
    mark: "05:58",
    lines: ["The windows go grey.", "The lamps switch off, one by one."],
  },
  {
    id: "book",
    image: "/images/atmo-hall.jpg",
    mark: "06:00",
    lines: ["One new line in the book.", "In a child's handwriting."],
  },
];

export type Ending = {
  key: "stayed" | "went";
  label: string;
  headline: string;
  body: string[];
  signoff: string;
};

export const ENDINGS: Record<"stayed" | "went", Ending> = {
  stayed: {
    key: "stayed",
    label: "You kept the light",
    headline: "You stayed a minute longer.",
    body: [
      "Twice the light almost died. Nobody asked you to hold it.",
      "You are the one who remembers people used to being forgotten. The boat has your name on it.",
    ],
    signoff: "\u2014 the last page of the guest book",
  },
  went: {
    key: "went",
    label: "You let go",
    headline: "You walked out.",
    body: [
      "The light fell and the corridor got longer and you did not chase it.",
      "Letting go is a skill, not a verdict. The boat is still on the desk.",
    ],
    signoff: "\u2014 the lamp, half asleep",
  },
};

export function pickEnding(completed: number, slipped: number): Ending {
  const stayed = completed >= 2 && slipped <= 2;
  return stayed ? ENDINGS.stayed : ENDINGS.went;
}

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
