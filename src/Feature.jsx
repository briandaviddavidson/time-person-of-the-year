import React from 'react';

// Spotlight on the most recent honoree, shown above the charts.
export default function Feature({ person }) {
  if (!person) return null;
  const born = Number(person.birth);
  const age = born ? Number(person.year) - born : null;
  const wiki = `https://en.wikipedia.org/wiki/${person.name.replace(/ /g, '_')}`;

  return (
    <section className="feature" aria-labelledby="feature-name">
      {person.photo && (
        <figure className="feature__photo">
          <img
            src={`${import.meta.env.BASE_URL}${person.photo}`}
            alt={`${person.name} on the cover of TIME`}
          />
          <figcaption>
            Cover:{' '}
            <a href={person.photoSource} target="_blank" rel="noopener noreferrer">
              {person.photoCredit}
            </a>
            {person.photoLicense && (
              <>
                ,{' '}
                <a href={person.photoLicenseUrl} target="_blank" rel="noopener noreferrer">
                  {person.photoLicense}
                </a>
              </>
            )}
          </figcaption>
        </figure>
      )}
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
