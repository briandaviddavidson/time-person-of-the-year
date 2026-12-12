// Temporary spotlight on the newest honoree. Charts call isHighlighted() to
// decide whether to mark a record; the spotlight switches itself off after
// December 31 of the honoree's year, so no cleanup is needed in the new year.

const people = require('../data/people.json');

const latest = people.reduce((a, b) => (Number(b.year) > Number(a.year) ? b : a));

export const HIGHLIGHT = {
  name: latest.name,
  year: Number(latest.year),
  country: latest.country,
  category: latest.category,
};

export function highlightActive(now = new Date()) {
  return now <= new Date(HIGHLIGHT.year, 11, 31, 23, 59, 59);
}

export function isHighlighted(d) {
  return (
    highlightActive() && d.name === HIGHLIGHT.name && Number(d.year) === HIGHLIGHT.year
  );
}
