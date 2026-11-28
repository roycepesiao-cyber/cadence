export const OVERTAKE_LINES: string[] = [
  'Just passed you on the leaderboard, {name}. Honestly did not even have to try that hard.',
  'Walked right past your score while you were thinking about starting. Thanks for #1.',
  'Took your spot while you hesitated on task one. Whenever you are ready.',
  'I am sitting at #1 now. Let me know if you plan on doing anything today, {name}.',
  'You left the door wide open for #1. Might want to check off a task or two.',
];

export const ZERO_XP_6PM_LINES: string[] = [
  'It is past 6 PM and your score is still zero, {name}. Bold strategy.',
  'The day is almost over and you have zero XP. Are we pretending the list does not exist?',
  'Clocking zero points by evening is rough. Even one habit would save you some dignity.',
  'Zero XP past dinner time. At this point I am competing against an empty chair.',
];

export const BEHIND_USER_LINES: string[] = [
  'Enjoy #1 for the next ten minutes, {name}. I am right behind you.',
  'Cute little lead you built there. Do not get too comfortable.',
  'Keep checking off tasks. One lazy afternoon and that #1 spot is mine again.',
  'Not bad today, {name}. Still think I will pass you before tonight.',
];

export const IDLE_CHECK_LINES: string[] = [
  'Still staring at the task list, {name}? It does not check itself off.',
  'Zero progress and dropping on the board. Pick one tiny step and knock it out.',
  'You have had this app open long enough to finish at least one habit, {name}.',
  'Checking your stats will not move you up the rankings. Finishing one task will.',
  'Quick question, {name}: are we actually working today or just admiring the interface?',
];

export const REPLY_REACTIONS: Record<'watch_me' | 'five_mins' | 'muted', string[]> = {
  watch_me: [
    'Talk is cheap, {name}. Put some points on the board and prove it.',
    'Alright, show me. I will wait right here at the top of the list.',
  ],
  five_mins: [
    'Five minutes? Setting a mental timer. Do not disappoint both of us.',
    'Sure, "five minutes." Just finish one thing before you get distracted.',
  ],
  muted: [
    'Muting me does not erase your task list, {name}. Good luck though.',
    'Fair enough. I will let the leaderboard speak for itself.',
  ],
};
