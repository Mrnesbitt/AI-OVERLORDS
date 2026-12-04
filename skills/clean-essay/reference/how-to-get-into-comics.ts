import type {Scene, Video} from '../essay/types';

// "How to Get Into Comics": Retro Poster look, timed to the voiceover.
// public/how-to-get-into-comics/vo.mp3 is the four recorded parts joined with 3 s gaps (for the chapter cards)
// and a 6 s tail for the end card, after a 5 s silent title open. Each scene's `at` is when it starts in the voiceover, in seconds:
// P1(t) etc. turn a time inside a recorded part (from the Whisper transcript) into a time on the full track.
const INTRO = 5; // a silent title open before the voice starts (vo.mp3 begins with 5 s of silence)
const P1 = (t: number) => INTRO + t;
const P2 = (t: number) => INTRO + 53.726 + t;
const P3 = (t: number) => INTRO + 208.377 + t;
const P4 = (t: number) => INTRO + 351.122 + t;
const VO_END = INTRO + 480.66;
const SOURCES = 10; // silent Sources card after the end card
const TOTAL = VO_END + SOURCES;

const COMMENT = 'Can you do a video about understanding comics? I grew up reading comics. Most comics where easy to pick up and read in general. Now a days it seems like most comics I read are super boring and all the characters feel hollow.';

// Title Case for card headlines (keeps *highlights*, quotes and ALL-CAPS words)
const SMALL = new Set(['a', 'an', 'the', 'and', 'or', 'but', 'of', 'to', 'in', 'on', 'for', 'at', 'by', 'as', 'if']);
const TC = (text: string) => text.split(' ').map((w, i) => {
  const m = w.match(/[A-Za-z]/);
  if (!m || m.index === undefined) return w;
  const bare = w.replace(/[^A-Za-z’']/g, '').toLowerCase();
  if (i > 0 && SMALL.has(bare)) return w;
  return w.slice(0, m.index) + w[m.index].toUpperCase() + w.slice(m.index + 1);
}).join(' ');

// Unsplash photo with its credit
const U = (id: string, by: string) => ({src: `unsplash-${id}.jpg`, credit: `Photo by ${by} on Unsplash`});
// Covers and posters (small, low-resolution copies, used for commentary)
const C = {
  civilwar: 'cover-civilwar.jpg', crisis: 'cover-crisis.jpg', secretwars: 'cover-secretwars.png',
  new52: 'cover-new52.jpg', supergirl: 'cover-supergirl.jpg',
};

type Cue = Scene & {at: number};
const cues: Cue[] = [
  // ---------- title open (no voice yet) ----------
  {at: 0, type: 'covers', hero: true, kicker: 'Simple but Complex', title: 'How to Get Into Comics', subtitle: 'A guide for the completely lost',
    items: [{src: C.civilwar, at: 0.9}, {src: C.crisis, at: 1.4}, {src: C.secretwars, at: 1.9}, {src: C.new52, at: 2.4}],
    credit: 'Covers © Marvel Comics and DC Comics'},

  // ---------- 01 · Part 1: the comment ----------
  {at: P1(0), type: 'send', lines: ['Can you do a video', 'about understanding', 'comics? I grew up', 'reading comics…'], kicker: 'From the comments', title: 'A Viewer’s Comment'},
  {at: P1(3.6), type: 'comment', note: 'From the comments', text: COMMENT, highlight: 'super boring'},
  {at: P1(19.48), type: 'image', ...U('OOKnZA6nhqA', 'Jonathan Cooper'), pan: 'in',
    caption: 'Not every comic is great. But you *can* find the ones that actually click.'},
  {at: P1(27.6), type: 'statement', kicker: 'Today', text: TC('How to get into comics, *even if you feel completely lost*.'),
    image: {src: 'unsplash-eIOPDU3Fkwk.jpg', credit: 'Photo by Waldemar Brandt on Unsplash'}},
  {at: P1(34.24), type: 'image', ...U('mcxbFXsghnE', 'Allen Y'), pan: 'out',
    caption: 'Next video: how the *companies* behind comics are set up.'},
  {at: P1(44.74), type: 'statement', kicker: 'But first', text: TC('Why does getting into comics feel so *overwhelming*?'), art: 'stack'},

  // ---------- 02 · Part 2: where to start (tips 1 and 2) ----------
  {at: P1(50.73), type: 'chapter', title: 'Where to Start'},
  {at: P2(0.13), type: 'image', ...U('27kCu7bXGEI', 'Erik Mclean'), pan: 'left',
    caption: 'Years of *retcons* and *reboots*. Who died, who came back, who’s secretly someone else.'},
  {at: P2(12.48), type: 'stat', value: 10, label: 'seasons deep. That’s what jumping into a long-running comic feels like.'},
  {at: P2(16.94), type: 'statement', text: TC('That’s not you being slow. That’s just how *long-running comics* work.'), art: 'tv'},
  {at: P2(22.56), type: 'image', ...U('5p_7M5MP2Iw', 'Štefan Štefančík'), pan: 'in',
    caption: 'So I wrote a simple guide for a friend. *No jargon, no homework.*'},
  {at: P2(33.99), type: 'statement', kicker: 'Starting from scratch', text: TC('Here’s how I’d get into comics *today*.'), art: 'flag'},
  {at: P2(37.92), type: 'statement', kicker: 'Tip 1', text: TC('Don’t learn a whole universe. Pick *ONE* character.'), art: 'mask'},
  {at: P2(45.61), type: 'image', ...U('gj-IkQ5-uUY', 'Trevor John Williams'), pan: 'right',
    caption: 'Look up a reading order, or just grab whatever *cover* catches your eye.'},
  {at: P2(52.16), type: 'definition', term: 'Run', kind: 'noun', meaning: 'A stretch of issues by the same writer or creative team. Think of it as a *season* of a TV show. Start at *issue #1*.'},
  {at: P2(63.93), type: 'image', ...U('A950FBnYLGs', 'Mick Haupt'), pan: 'in',
    caption: 'Modern comics have tons of *jumping-on points*. No need to go back to the sixties.'},
  {at: P2(69.76), type: 'covers', title: TC('Big events look *intimidating*'), caption: 'But they almost always come with *tie-ins* for individual characters.',
    items: [{src: C.civilwar, label: 'Civil War', at: 2.57}, {src: C.crisis, label: 'Crisis', at: 3.2}, {src: C.secretwars, label: 'Secret Wars', at: 3.9}],
    credit: 'Covers © Marvel Comics and DC Comics'},
  {at: P2(81.39), type: 'covers', kicker: 'For example', title: TC('Spider-Man’s story in *Civil War*'), caption: 'Just follow your guy through the tie-ins. Don’t worry about the rest.',
    items: [{src: C.civilwar, label: 'Civil War #7 (2007)', at: 0.5}], credit: 'Cover art by Steve McNiven © Marvel Comics'},
  {at: P2(87.33), type: 'statement', kicker: 'Editor’s note', text: TC('“See issue #___ for more context”? That’s *optional*.'), art: 'note'},
  {at: P2(92.34), type: 'statement', kicker: 'Bottom line', text: TC('It’s a breadcrumb, not a requirement. Start where *YOU* want.'), art: 'trail'},
  {at: P2(96.48), type: 'image', ...U('3CLPBgNuX40', 'Camilo Rueda López'), pan: 'in',
    caption: 'The next trap: feeling like you have to *catch up on everything* first.'},
  {at: P2(104.25), type: 'statement', kicker: 'Tip 2', text: TC('Stop treating comics like *homework*.'), art: 'homework'},
  {at: P2(108.73), type: 'list', title: TC('You don’t need to learn…'), items: ['Every *backstory*', 'Every *retcon*', 'A *master timeline*'], times: [0.8, 2.6, 7.6]},
  {at: P2(119.64), type: 'image', ...U('wQuvshBx8A8', 'Markus Spiske'), pan: 'right',
    caption: 'Writers have handled the same character *different ways* for decades. A perfect timeline doesn’t exist.'},
  {at: P2(126.62), type: 'image', ...U('cWMhxNmQVq0', 'Tanja Tepavac'), pan: 'in',
    caption: 'Even the most dedicated fans have *gaps* in what they know.'},
  {at: P2(134.28), type: 'statement', text: TC('You don’t have to be a historian. Just *enjoy the story*.'), art: 'historian'},
  {at: P2(139.28), type: 'comment', note: 'Back to that comment', text: COMMENT, highlight: 'all the characters feel hollow'},
  {at: P2(146.24), type: 'image', ...U('82TpEld0_e4', 'AbsolutVision'), pan: 'in',
    caption: 'I can’t prove why. But I have a *theory*.'},

  // ---------- 03 · Part 3: why characters feel hollow ----------
  {at: P2(151.65), type: 'chapter', title: 'Why Characters Feel Hollow'},
  {at: P3(0.21), type: 'image', ...U('8SeJUmfahu0', 'Erik Mclean'), pan: 'out',
    caption: 'Decades of history keep *piling up* on the characters.'},
  {at: P3(5.2), type: 'image', src: 'unsplash-wjVbMOGkfOA.jpg', pan: 'in', credit: 'Photo by Aaron Smulktis on Unsplash · Source: NPR (June 15, 2016)',
    caption: 'Editors have worried it weighs them down, like *barnacles on a boat*.'},
  {at: P3(12.62), type: 'covers', kicker: 'Reboot', title: TC('Scrape it all off and *start over*.'), source: 'NPR (June 15, 2016); Maclean’s; Book Riot',
    caption: 'DC has cancelled and restarted most of its line at once, as with the New 52 in 2011. Marvel has done its own versions too.',
    items: [{src: C.new52, label: 'DC Comics: The New 52 #1 (2011)', at: 1.6}], credit: 'Cover © DC Comics'},
  {at: P3(21.36), type: 'image', ...U('X08CpWnZtWY', 'Daniel Shapiro'), pan: 'left',
    caption: 'If a character can die and come back, or have their past *rewritten*, why get *invested*?'},
  {at: P3(30.56), type: 'statement', text: TC('When a character is mostly there to set up the *next event*…'), art: 'dominoes'},
  {at: P3(41.23), type: 'statement', text: TC('…they become a *vessel* for whatever’s coming next.'), art: 'jar'},
  {at: P3(46.17), type: 'statement', kicker: 'Writer Brian Michael Bendis’s worry', text: TC('Leaning on history can lead to comics about *other comics*.'), art: 'nested', source: 'Maclean’s, “Comics: The continuity conundrum”'},
  {at: P3(53.75), type: 'image', src: 'unsplash-R5afJZi-NvY.jpg', pan: 'right', credit: 'Photo by Peter Herrmann on Unsplash',
    caption: 'Same problem, *bigger screen*: people are worn out on the MCU and the DCU.'},
  {at: P3(62.26), type: 'statement', kicker: 'Kevin Feige reportedly told colleagues', text: TC('Keeping up felt more like *homework* than entertainment.'), art: 'newspaper', source: 'The Wall Street Journal (May 2025), as reported by GamesRadar'},
  {at: P3(71.17), type: 'statement', kicker: 'The Journal also reported', text: TC('Insiders wondered if they’d built a *“no new fans club.”*'), art: 'rope', source: 'The Wall Street Journal (May 2025), via ComicBookMovie and SlashFilm'},
  {at: P3(80.65), type: 'image', ...U('A0FgI6AFjng', 'Meg Boulden'), pan: 'in',
    caption: 'How do you fix fatigue when every project sells *the next one*?'},
  {at: P3(89.22), type: 'covers', kicker: 'June 2026', title: TC('Even after DC’s movie reboot, *Supergirl* opened to very poor box office.'), source: 'SlashFilm; GamesRadar (June 29, 2026)',
    items: [{src: C.supergirl, label: 'Supergirl (2026)', at: 0.6}], credit: 'Poster © DC Studios / Warner Bros. Pictures'},
  {at: P3(97.07), type: 'statement', kicker: 'DC’s leaders call it', text: TC('*“Mediocre movie fatigue.”* That’s kind of my point.'), art: 'sleepy', source: 'GamesRadar (April 29, 2026)'},
  {at: P3(107.84), type: 'statement', text: TC('A story that *stands on its own* doesn’t wear people out.'), art: 'standing'},
  {at: P3(110.83), type: 'list', title: TC('Not the only reason'), items: ['*Streaming*', 'Losing *China* as a big market', 'Fans who *love* deep continuity'], times: [3.6, 5.2, 7.8], source: 'Variety; The Playlist (July 1, 2026)'},
  {at: P3(122.74), type: 'image', ...U('CsZQ50xO35I', 'Brett Jordan'), pan: 'in',
    caption: 'So as a reader, what do you *do* about it?'},
  {at: P3(127.61), type: 'list', title: TC('Stories that stand on their own'), items: ['A *run* with a clear beginning and end', 'A *standalone* book', 'A *creator-owned* series'], times: [1.6, 4.2, 5.8]},

  // ---------- 04 · Part 4: get a guide, follow your taste ----------
  {at: P3(139.74), type: 'chapter', title: 'Your Way In'},
  {at: P4(0.18), type: 'statement', kicker: 'Tip 3', text: TC('Get a *guide*. You don’t have to do this alone.'), art: 'compass'},
  {at: P4(3.92), type: 'image', ...U('tMI2_-r5Nfo', 'Corinne Kutz'), pan: 'in',
    caption: 'YouTube channels: a *supplement* to reading, not a replacement.'},
  {at: P4(9.92), type: 'list', title: TC('Channels worth a look'), items: ['*Comicstorian*: narrated readings', '*Mullet-Man Comics*: themes and context', '*Comics Explained*: deep analysis'], times: [0.6, 5.9, 11]},
  {at: P4(26.0), type: 'list', title: TC('Where to read legally'), items: ['*Marvel Unlimited*: low-cost, great for big events', '*DC Universe Infinite*: the same idea for DC', '*Comixology & Kindle*: buy issues, lots of indie'], times: [4.4, 10.9, 15.8]},
  {at: P4(47.72), type: 'image', layout: 'split', src: 'unsplash-6iZC50eJ7MI.jpg', pan: 'left', credit: 'Photo by Jim Petkiewicz on Unsplash',
    text: TC('*Hoopla*: free with a library card'), caption: 'Digital comics from Marvel, DC, Image and Dark Horse.'},
  {at: P4(54.01), type: 'statement', kicker: 'Tip 4', text: TC('Follow your taste, *not the noise*.'), art: 'heart'},
  {at: P4(63.76), type: 'image', ...U('nUL9aPgGvgM', 'Miika Laaksonen'), pan: 'in',
    caption: 'Comics are storytelling through art. Not a test, and there’s *no bouncer* at the door.'},
  {at: P4(69.12), type: 'statement', kicker: 'All valid places to start', text: TC('Marvel · DC · Image · Top Cow · Boom Studios · Dark Horse · *webcomics*'), art: 'spines'},
  {at: P4(77.12), type: 'image', ...U('lUgO0ozZ480', 'Markus Spiske'), pan: 'right',
    caption: 'Start with whatever looks interesting. That’s how every *longtime reader* got hooked.'},
  {at: P4(83.36), type: 'comment', note: 'My direct answer', text: COMMENT, highlight: 'super boring'},
  {at: P4(92.28), type: 'list', title: TC('The short answer'), items: ['Pick *one* character or creative team', 'Start at *issue #1*', 'Follow what *you* like'], times: [0.4, 2.6, 4.4]},
  {at: P4(101.32), type: 'image', ...U('5p_7M5MP2Iw', 'Štefan Štefančík'), pan: 'out',
    caption: 'The full guide is on *simplebutcomplex.com*. Send it to a friend who wants to start.'},
  {at: P4(109.84), type: 'image', ...U('wK-elt11pF0', 'Jonas Leupe'), pan: 'in',
    caption: 'Tell me in the comments: what *character* would you start with?'},
  {at: P4(113.64), type: 'end', text: TC('Next video: Why comics feel this way'), cta: 'How comic companies are set up, and where indie creators fit in'},
  {at: VO_END, type: 'sources', title: 'Sources', items: [
    'Simple But Complex: “How to Get Into Comics” (blog)',
    'NPR: “DC Comics’ Rebirth: When the Super-Villain Is Your Own History” (June 15, 2016)',
    'Maclean’s: “Comics: The continuity conundrum”',
    'Book Riot: “A Brief History of Marvel Reboots”',
    'ComicBook.com: “Canon and Continuity Are Killing Comics”',
    'The Wall Street Journal (May 2025), as reported by GamesRadar (May 6, 2025), ComicBookMovie (May 5, 2025) and SlashFilm',
    'The Popverse: Kevin Feige’s “no homework” approach',
    'SlashFilm: Supergirl box office; “5 Reasons Supergirl Flopped”',
    'GamesRadar: Supergirl opening weekend (June 29, 2026); “mediocre movie fatigue” (April 29, 2026)',
    'Variety (Australia): Supergirl box office',
    'Tom’s Guide; The Playlist (July 1, 2026)',
    'The Comics Beat: “The story that should terrify the American comics industry”',
  ], note: 'Covers and posters are shown for commentary and criticism; © their publishers and studios. Photos from Unsplash, credited on screen. Full links in the description.'},
];

// A scene's length runs to the next cue, plus the next scene's transition (transitions overlap the two scenes).
const TRANS = (s: Scene) => (s.type === 'chapter' ? 20 : 16) / 30;
const scenes: Scene[] = cues.map(({at, ...s}, i) => {
  const next = cues[i + 1];
  const seconds = next ? next.at - at + TRANS(next) : TOTAL - at;
  return {...s, seconds} as Scene;
});

export const howToGetIntoComics: Video = {
  id: 'how-to-get-into-comics',
  title: 'How to Get Into Comics',
  format: '16:9',
  look: 'poster',
  channel: 'Simple but Complex',
  logo: 'logo-sbc.png',
  voiceover: 'how-to-get-into-comics/vo.mp3',
  scenes,
};
