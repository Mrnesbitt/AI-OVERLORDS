import type {Video} from '../essay/types';

// A transparent overlay for your editor: render it as ProRes 4444 and lay it over your footage.
export const lowerThird: Video = {
  id: 'lower-third',
  title: 'Name lower third',
  format: '16:9',
  transparent: true,
  scenes: [{type: 'lowerthird', name: 'Your Name', title: 'Host, Comics 101', seconds: 6}],
};
