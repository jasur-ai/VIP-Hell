/**
 * VIP HELL — "One Night"
 *
 * Twelve moments. One screen each. One line at a time.
 * The reader taps to continue and holds twice to keep a lamp alive.
 * There is nothing to read ahead, nothing to scroll past, nothing to solve.
 *
 * All copy is fiction. No real people, no real events.
 */

export type Beat = {
  id: string;
  /** One to three short lines. Shown one after another, never all at once. */
  lines: string[];
  /** Background plate. */
  image: string;
  /** Small label, e.g. "03:12". */
  mark?: string;
  /** Hold gate. The night waits until the finger stays down long enough. */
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
    lines: [
      "You did not book a room.",
      "But every light on the street is off except one.",
      "And it is under a door.",
    ],
  },
  {
    id: "desk",
    image: "/images/atmo-window.jpg",
    mark: "03:19",
    lines: [
      "The clerk turns the guest book twice.",
      "\"You are not in it.\"",
      "\"The hotel remembers everyone.\"",
    ],
  },
  {
    id: "key",
    image: "/images/atmo-door.jpg",
    mark: "03:22",
    lines: ["He gives you a key anyway.", "He should not have."],
  },
  {
    id: "corridor",
    image: "/images/atmo-corridor.jpg",
    mark: "03:26",
    lines: [
      "The fourth floor has no windows.",
      "One lamp. Already tired.",
      "It burns because someone is paying attention.",
    ],
    hold: {
      seconds: 4.5,
      label: "Hold to keep the light",
      whileHolding: "It steadies. Something stops moving.",
      done: "You held on. The lamp remembered you for it.",
      slipped: "It sinks. One step closer, in the dark.",
    },
  },
  {
    id: "room",
    image: "/images/atmo-bed.jpg",
    mark: "04:03",
    lines: [
      "The door was already open.",
      "A boy sits on the floor, folding a paper boat.",
      "\"Are you here for me?\"",
    ],
  },
  {
    id: "hall",
    image: "/images/atmo-hall.jpg",
    mark: "04:40",
    lines: [
      "Downstairs, every table is full.",
      "Every chair has a name card.",
      "You walk the length of the room.",
      "You do not find yours.",
    ],
  },
  {
    id: "names",
    image: "/images/atmo-hall.jpg",
    mark: "04:44",
    lines: ["Nobody looks up.", "Not because they hate you.", "Because to them, you are not there."],
  },
  {
    id: "mirror",
    image: "/images/atmo-mirror.jpg",
    mark: "05:11",
    lines: [
      "The mirror is so dark it looks painted.",
      "Still — someone is standing in it.",
    ],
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
    image: "/images/atmo-door.jpg",
    mark: "05:44",
    lines: [
      "The boy is in the doorway. He has stopped folding.",
      "\"I know your name,\" he says.",
      "\"I've been writing it on the boats.\"",
    ],
  },
  {
    id: "hand",
    image: "/images/atmo-corridor.jpg",
    mark: "05:47",
    lines: ["He holds one out.", "There it is, spelled exactly right.", "\"You can stay. Or you can go.\""],
  },
  {
    id: "dawn",
    image: "/images/dawn.jpg",
    mark: "05:58",
    lines: ["The window goes grey.", "The lamps turn themselves off.", "One by one."],
  },
  {
    id: "book",
    image: "/images/dawn.jpg",
    mark: "06:00",
    lines: ["On the last page of the guest book,", "one new entry.", "In a child's handwriting."],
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
    label: "You stayed",
    headline: "The one who kept the light on.",
    body: [
      "Twice the light almost died and twice you held it there. Nobody asked you to. Nobody was watching.",
      "That is who you are. You stay a minute longer than you have to, and you remember the people who are used to being forgotten.",
      "It is not a soft thing. It is the hardest thing there is.",
      "The hotel will not remember you. A boy wrote your name on a paper boat. That will do.",
    ],
    signoff: "— the last page of the guest book",
  },
  went: {
    key: "went",
    label: "You walked out",
    headline: "The one who let go.",
    body: [
      "You let the light fall and the corridor got longer and you did not chase it. You have done this before.",
      "Nobody taught you that. You learned it by holding something once and having it go out anyway.",
      "Letting go is a skill, not a verdict.",
      "The boat is still on the desk. It is not too late to pick it up.",
    ],
    signoff: "— the lamp, half asleep",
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
    text: "At night you saw light under the door. You sat up to look — nothing. You lay back down. The light returned. The third time you almost laughed: it only appeared when you were lying down. It was waiting for you to get comfortable.",
  },
  {
    title: "My Mother's Voice",
    text: "My phone rang. It was my mother. \"Are you home?\" — \"Yes.\" — \"Don't open the door, I just arrived.\" The doorbell rang. I called again. My mother answered: \"I'm at home, son. Who is this?\"",
  },
  {
    title: "Thin Walls",
    text: "My neighbour knocks three times every evening, slowly. One night I knocked back. In the morning they told me his flat had been empty for four months. That evening it came again. Twice — and someone answered with me.",
  },
];
