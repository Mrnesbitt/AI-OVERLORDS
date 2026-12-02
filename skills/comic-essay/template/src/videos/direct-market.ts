import type {Video} from '../essay/types';

// Example essay video. Copy this file to start a new one.
export const directMarket: Video = {
  id: 'direct-market',
  title: 'How comic shops get their comics',
  format: '9:16',
  theme: 'paper',
  // voiceover: 'direct-market-vo.mp3',        // put audio files in public/
  // music: {src: 'bed.mp3', volume: 0.12},
  scenes: [
    {type: 'title', kicker: 'Comics 101', title: 'The Direct Market', subtitle: 'How comic shops *actually* get their comics'},
    {type: 'statement', chapter: 'The old way', text: 'For decades, comics were sold on *newsstands*, next to magazines and candy.'},
    {type: 'compare', title: 'Two ways to sell a comic',
      left: {label: 'Newsstand', text: 'Unsold copies go back for *credit*. Low risk, small discount.'},
      right: {label: 'Comic shop', text: 'Copies are bought *outright*. No returns, bigger discount.'}},
    {type: 'image', chapter: 'The new way', src: 'demo-shop.svg', caption: 'Specialty shops bet on exactly what their readers want.', pan: 'in'},
    {type: 'timeline', title: 'A quick history', events: [
      {year: 'Early 1970s', text: 'Phil Seuling pitches *non-returnable* sales to publishers.'},
      {year: '1980s', text: 'Comic shops spread. Indie publishers find shelf space.'},
      {year: '1990s', text: 'Boom, bust, and one distributor left standing.'},
      {year: '2020s', text: 'Distribution splits up again.'},
    ]},
    {type: 'list', title: 'Why it mattered', items: ['Shops order what fans *actually* want', 'Indie books get a real shot', 'Fans get a weekly ritual: *new comic day*']},
    {type: 'stat', value: 50, suffix: '+', label: 'years of comic shops selling this way', commas: false},
    {type: 'quote', quote: 'Every comic shop is a bet that you will come back next week.', who: 'Comics 101'},
    {type: 'end', text: 'Next time you visit a comic shop, you are looking at *50 years* of history.', cta: 'Follow for more comics history'},
  ],
};
