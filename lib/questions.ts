export type Question = {
  id: string;
  prompt: string;
  hint: string;
};

export const QUESTIONS: Question[] = [
  {
    id: "q1_free_day",
    prompt:
      "You wake up to a totally free Saturday — no errands, no obligations, nobody needs anything from you. What do you actually do with it?",
    hint: "Not what sounds productive — what you'd really reach for first.",
  },
  {
    id: "q2_something_broke",
    prompt:
      "Something at home breaks or stops working right now — could be anything. Walk me through what you actually do in the next hour.",
    hint: "Fix it yourself, call someone, look it up, ignore it for now, turn it into a bigger project? Just be honest.",
  },
  {
    id: "q3_no_leader",
    prompt:
      "You're in a group project or plan and nobody has clearly taken charge. What happens next, with you in the room?",
    hint: "Do you step up, wait and see, push back on how it's being run, or just go with whatever gets decided?",
  },
  {
    id: "q4_friend_overwhelmed",
    prompt:
      "A friend calls you late, completely overwhelmed and not making much sense. Walk me through how you'd actually show up for them.",
    hint: "Listen and let them vent, ask questions to unpack it, offer solutions, drop everything and go to them?",
  },
  {
    id: "q5_bend_rule",
    prompt:
      "You're in a situation where you could bend or skip a rule and genuinely no one would find out or care. What goes through your head?",
    hint: "Could be a small thing — a line, a form, a 'you're not supposed to.' Do you do it, hesitate, or not even consider it?",
  },
  {
    id: "q6_good_news",
    prompt:
      "You just got a genuine win — something worked out, you got good news. What do you do in the first few minutes after?",
    hint: "Call someone, sit with it quietly, celebrate loudly, immediately think 'what's next,' post about it?",
  },
  {
    id: "q7_admire",
    prompt:
      "Think of one person, real or public, alive or not, who you genuinely admire. Who are they, and what specifically about them pulls you in?",
    hint: "Could be a parent, a teacher, an author, a public figure. What is it — their courage, their kindness, their mind, their humility, their creativity?",
  },
];

export const ARCHETYPES = [
  "Sage",
  "Caregiver",
  "Everyman",
  "Innocent",
  "Hero",
  "Explorer",
  "Rebel",
  "Magician",
  "Lover",
  "Jester",
  "Creator",
  "Ruler",
] as const;

export type Archetype = (typeof ARCHETYPES)[number];