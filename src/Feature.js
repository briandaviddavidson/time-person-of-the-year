import React from 'react';

// Spotlight on the most recent honoree, shown above the charts.
export default function Feature({ person }) {
  if (!person) return null;
  const born = Number(person.birth);
  const age = born ? Number(person.year) - born : null;
  const wiki = `https://en.wikipedia.org/wiki/${person.name.replace(/ /g, '_')}`;

  return (
    <section className="feature" aria-labelledby="feature-name">
      <p className="feature__eyebrow">
        {person.year} {person.honor.replace(/year/, 'Year')}
      </p>
      <h2 className="feature__name" id="feature-name">
        <a href={wiki} target="_blank" rel="noopener noreferrer">
          {person.name}
        </a>
      </h2>
      <p className="feature__title">
        {[person.title, person.country].filter(Boolean).join(' · ')}
        {age ? ` · age ${age}` : ''}
      </p>
      <p className="feature__context">{person.context}</p>
    </section>
  );
}
