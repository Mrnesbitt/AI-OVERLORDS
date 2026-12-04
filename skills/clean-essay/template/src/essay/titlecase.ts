// Title Case for card headlines (house style): capitalises every word except short joining words,
// keeps *highlights*, quotes and ALL-CAPS words.  import {TC} from '../essay/titlecase';  title: TC('how to get into comics')
const SMALL = new Set(['a', 'an', 'the', 'and', 'or', 'but', 'of', 'to', 'in', 'on', 'for', 'at', 'by', 'as', 'if']);
export const TC = (text: string) => text.split(' ').map((w, i) => {
  const m = w.match(/[A-Za-z]/);
  if (!m || m.index === undefined) return w;
  const bare = w.replace(/[^A-Za-z’']/g, '').toLowerCase();
  if (i > 0 && SMALL.has(bare)) return w;
  return w.slice(0, m.index) + w[m.index].toUpperCase() + w.slice(m.index + 1);
}).join(' ');
