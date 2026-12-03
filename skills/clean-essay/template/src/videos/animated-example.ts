import type {Video} from '../essay/types';
import {CAST} from '../essay/cast.ts';

// Animated example episode. Copy this file to start a new one.
export const howComicsAreMadeAnimated: Video = {
  id: 'how-comics-are-made-animated',
  title: 'How a Comic Gets Made',
  format: '16:9',
  theme: 'light',
  channel: 'Comics 101',
  transition: 'fade',
  scenes: [
    {type: 'set', set: 'street', camera: 'pan-right', kicker: 'Comics 101', title: 'How a Comic Gets Made',
      actors: [{x: 0.28, to: 0.5, look: CAST.reader, action: 'idle', facing: 'right'}],
      props: [{kind: 'sign', x: 0.66, label: 'New comics today'}], seconds: 5.5},
    {type: 'set', set: 'room', camera: 'push-in', transition: 'slide',
      actors: [{x: 0.5, look: CAST.host, action: 'talk', say: 'Every comic is made by a team.', sayAt: 0.6}],
      props: [{kind: 'plant', x: 0.36}, {kind: 'lamp', x: 0.62}],
      caption: 'Most monthly comics pass through *five* pairs of hands before they reach yours.'},

    {type: 'chapter', title: 'The script', transition: 'wipe'},
    {type: 'set', set: 'studio', camera: 'push-in',
      actors: [{x: 0.47, look: CAST.writer, action: 'write', facing: 'right'}],
      props: [{kind: 'desk', x: 0.53, items: 'typewriter'}, {kind: 'bookcase', x: 0.32}],
      caption: 'It starts with the *writer*: every panel described, every line of dialogue written.'},

    {type: 'chapter', title: 'The art', transition: 'wipe'},
    {type: 'set', set: 'studio', camera: 'push-in',
      actors: [{x: 0.44, look: CAST.penciller, action: 'draw', facing: 'right'}],
      props: [{kind: 'easel', x: 0.53}, {kind: 'lamp', x: 0.36}],
      caption: 'The *penciller* turns words into pages: panels, figures and storytelling.'},
    {type: 'set', set: 'studio', camera: 'pan-right', transition: 'whip',
      actors: [
        {x: 0.36, look: CAST.inker, action: 'write', facing: 'right'},
        {x: 0.62, look: CAST.colorist, action: 'draw', facing: 'right'},
      ],
      props: [{kind: 'desk', x: 0.42, items: 'papers'}, {kind: 'easel', x: 0.7, items: 'color'}],
      caption: 'The *inker* makes the lines final. The *colorist* sets the mood and the light.'},
    {type: 'set', set: 'room', camera: 'drift',
      actors: [{x: 0.4, look: CAST.host, action: 'point', facing: 'right', say: 'Balloons lead your eye!', sayAt: 1}],
      props: [{kind: 'page', x: 0.56, lift: 180, items: 'balloons'}],
      caption: 'Then the *letterer* places every balloon, caption and sound effect.'},
    {type: 'list', title: 'One page, four passes', items: ['*Pencils*: layout and storytelling', '*Inks*: clean, final lines', '*Colors*: mood and focus', '*Letters*: words that guide the eye']},

    {type: 'chapter', title: 'To the shelf', transition: 'wipe'},
    {type: 'set', set: 'factory', camera: 'pull-out',
      actors: [{x: 0.33, look: CAST.printer, action: 'point', facing: 'right'}],
      props: [{kind: 'press', x: 0.52}, {kind: 'boxes', x: 0.72}],
      caption: 'Finished files go to the *printer*, and thousands of copies roll off the press.'},
    {type: 'set', set: 'street', camera: {from: [0.3, 1.05], to: [0.62, 1.05]}, transition: 'slide',
      props: [{kind: 'truck', x: 0.12, to: 0.8, label: 'Comics'}],
      caption: 'A *distributor* ships the copies to comic shops.'},
    {type: 'set', set: 'shop', camera: 'drift', sign: 'Comics',
      actors: [
        {x: 0.32, to: 0.53, look: CAST.reader, action: 'read', facing: 'right', say: 'Finally!', sayAt: 3.2},
        {x: 0.72, look: CAST.shopkeeper, action: 'wave', facing: 'left'},
      ],
      props: [{kind: 'counter', x: 0.72, front: true}, {kind: 'stack', x: 0.585}],
      caption: 'And on release day, a reader takes it home.', seconds: 6},

    {type: 'compare', title: 'One person, or a team?',
      left: {label: 'Solo creator', text: 'Writes, draws, inks, colors and letters it all. Common in *indie* comics and webcomics.'},
      right: {label: 'Team', text: 'A specialist for each job. Standard for *monthly* superhero comics.'}},
    {type: 'set', set: 'stage', camera: 'push-in',
      actors: [{x: 0.5, look: CAST.host, action: 'cheer', say: 'Check the credits!', sayAt: 0.5}],
      caption: 'Next time you read a comic, every name on the *credits* page did one of these jobs.'},
    {type: 'end', text: 'Thanks for watching.', cta: 'Subscribe for more on how comics are made'},
  ],
};
