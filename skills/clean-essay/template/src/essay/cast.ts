import type {Look} from './character';

// The channel's recurring cast. Reuse these looks so characters stay the same from scene to scene and video to video.
// The cast is predominantly Black, with other people of color. Add new characters here rather than inline.
export const CAST = {
  // Dre, the host: glasses, beard, striped sweater
  host: {skin: 'dark', hair: 'fade', hairColor: '#1a1412', beard: true, glasses: true, outfit: 'sweater', shirt: '#b4532a', shirt2: '#e9c9a8', pants: '#2f3a44', build: 'average', head: 'round'},
  // Imani, a writer: locs, earrings, open jacket
  writer: {skin: 'deep', hair: 'locs', hairColor: '#2a1b14', outfit: 'jacket', shirt: '#6d7f5e', shirt2: '#f2e6d0', pants: '#4a4036', earrings: true, build: 'slim', head: 'oval'},
  // Malik, a penciller: afro, hoodie
  penciller: {skin: 'brown', hair: 'afro', hairColor: '#1f1714', outfit: 'hoodie', shirt: '#5b8aa6', pants: '#2f3a44', shoes: '#fffdf8', build: 'average', head: 'round'},
  // Keisha, an inker: puffs, overalls
  inker: {skin: 'deep', hair: 'puffs', hairColor: '#1f1714', outfit: 'overalls', shirt: '#f2e6d0', pants: '#3f5f7a', earrings: true, build: 'round', head: 'round'},
  // Sofia, a colorist (Afro-Latina): curls, dress
  colorist: {skin: 'medium', hair: 'curly', hairColor: '#3b2416', outfit: 'dress', shirt: '#e0a458', pants: '#3a3a40', earrings: true, build: 'slim', head: 'oval'},
  // Big Mike, a press operator: bald, beard, apron
  printer: {skin: 'dark', hair: 'bald', hairColor: '#1a1412', beard: true, outfit: 'apron', shirt: '#56656f', pants: '#3a3a40', build: 'broad', head: 'square'},
  // Jay, a reader: braids, jacket, white sneakers
  reader: {skin: 'brown', hair: 'braids', hairColor: '#1f1714', outfit: 'jacket', shirt: '#8a6f9e', shirt2: '#f2e6d0', pants: '#3f5f7a', shoes: '#fffdf8', build: 'slim', head: 'round'},
  // Ms. Lin, the comic shop owner (East Asian): bob, glasses, apron
  shopkeeper: {skin: 'tan', hair: 'bob', hairColor: '#141414', glasses: true, outfit: 'apron', shirt: '#3f5f7a', pants: '#2a2723', build: 'average', head: 'oval'},
  // Aunt Bea, a regular: headwrap, tee
  regular: {skin: 'caramel', hair: 'headwrap', wrap: '#c9693f', outfit: 'tee', shirt: '#6d7f5e', pants: '#3a3a40', build: 'round', head: 'round', earrings: true},
} satisfies Record<string, Look>;
