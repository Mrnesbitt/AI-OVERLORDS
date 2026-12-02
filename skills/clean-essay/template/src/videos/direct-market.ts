import type {Video} from '../essay/types';

// Example essay video. Copy this file to start a new one.
export const directMarket: Video = {
  id: 'direct-market',
  title: 'How comic shops get their comics',
  format: '16:9',
  theme: 'light',
  // voiceover: 'direct-market-vo.mp3',       // files go in public/
  // music: {src: 'bed.mp3', volume: 0.1},
  scenes: [
    {type: 'title', kicker: 'Comics 101', title: 'The Direct Market', subtitle: 'How comic shops actually get their comics, and why it still shapes what you read.'},
    {type: 'definition', term: 'Direct market', kind: 'noun', meaning: 'Selling comics straight to specialty shops on a *non-returnable* basis, in exchange for a deeper discount.'},
    {type: 'chapter', title: 'The newsstand era'},
    {type: 'statement', text: 'For decades, comics were sold on *newsstands*, next to magazines and candy.'},
    {type: 'compare', title: 'Two ways to sell a comic',
      left: {label: 'Newsstand', text: 'Unsold copies go back for *credit*. Low risk, small discount.'},
      right: {label: 'Comic shop', text: 'Copies are bought *outright*. No returns, bigger discount.'}},
    {type: 'chapter', title: 'A new kind of store'},
    {type: 'image', layout: 'split', src: 'demo-shelf.svg', text: 'Specialty shops bet on exactly what *their* readers want.', caption: 'Ordering ahead, without returns, let stores stock deeper runs and smaller publishers.'},
    {type: 'timeline', title: 'A short history', events: [
      {year: 'Early 1970s', text: 'Phil Seuling pitches non-returnable sales to publishers.'},
      {year: '1980s', text: 'Comic shops spread, and indie publishers find shelf space.'},
      {year: '1990s', text: 'A boom, a bust, and one distributor left standing.'},
      {year: '2020s', text: 'Distribution splits up again.'},
    ]},
    {type: 'bars', title: 'Where a $4.99 comic goes', prefix: '$', highlight: 0, source: 'Illustrative example, not real data',
      items: [{label: 'Comic shop', value: 2.5}, {label: 'Publisher', value: 1.9}, {label: 'Distributor', value: 0.59}]},
    {type: 'chapter', title: 'Why it matters'},
    {type: 'list', title: 'What the direct market made possible', items: ['Shops order what their readers *actually* want', 'Independent books get a real shot', 'A weekly ritual: *new comic day*']},
    {type: 'stat', value: 50, suffix: '+', commas: false, label: 'years of comic shops selling this way'},
    {type: 'quote', quote: 'Every comic shop is a bet that you will come back next week.', who: 'Comics 101'},
    {type: 'end', text: 'Next time you walk into a comic shop, you are looking at *fifty years* of history.', cta: 'Subscribe for more comics history'},
  ],
};
