import React from 'react';
import { buildUrl } from './Table';
import photoData from './data/photos.json';
import './YearExplorer.css';

// Lets the reader look up their birth year, or any other year.
export default function YearExplorer({ people, photos = photoData }) {
  const years = [...new Set(people.map((p) => Number(p.year)).filter(Boolean))].sort((a, b) => a - b);
  const [year, setYear] = React.useState('');
  const index = years.indexOf(Number(year));
  const honorees = people.filter((p) => Number(p.year) === Number(year));

  const surprise = () => {
    const others = years.filter((y) => y !== Number(year));
    setYear(others[Math.floor(Math.random() * others.length)]);
  };

  return (
    <section className="explorer" aria-labelledby="explorer-heading">
      <h2 id="explorer-heading">Who was Person of the Year when you were born?</h2>
      <p className="explorer__lede">Pick your birth year, or any year since {years[0]}.</p>

      <div className="explorer__controls">
        <button type="button" onClick={() => setYear(years[index - 1])} disabled={index <= 0} aria-label="Previous year">
          ‹
        </button>
        <select aria-label="Year" value={year} onChange={(e) => setYear(e.target.value)}>
          <option value="" disabled>Choose a year</option>
          {[...years].reverse().map((y) => (
            <option key={y} value={y}>{y}</option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => setYear(years[index + 1])}
          disabled={index < 0 || index === years.length - 1}
          aria-label="Next year"
        >
          ›
        </button>
        <button type="button" className="explorer__surprise" onClick={surprise}>Surprise me</button>
      </div>

      <div aria-live="polite">
        {honorees.map((p) => (
          <Honoree key={`${p.year}|${p.name}`} person={p} extra={photos[`${p.year}|${p.name}`]} />
        ))}
      </div>

      <p className="explorer__vault">
        <a href="https://time.com/vault/subject/person-of-the-year/" target="_blank" rel="noopener noreferrer">
          Browse the original issues in the TIME Vault
        </a>
      </p>
    </section>
  );
}

function Honoree({ person: p, extra = {} }) {
  // Entries without their own photo data (the newest one) carry it in people.json.
  const photo = extra.photo || p.photo;
  const source = extra.source || p.photoSource;
  const cover = extra.cover || (!extra.photo && p.photoCredit === 'TIME');
  const link = extra.article
    ? `https://en.wikipedia.org/wiki/${encodeURI(extra.article.replace(/ /g, '_'))}`
    : buildUrl(p.name);
  const credit = cover ? 'TIME' : [extra.author || p.photoCredit, extra.license].filter(Boolean).join(', ');

  return (
    <article className="explorer__card">
      {photo && (
        <figure className="explorer__photo">
          <img src={`${import.meta.env.BASE_URL}${photo}`} alt={cover ? `TIME cover: ${p.name}` : extra.shows || p.name} />
          <figcaption>
            {extra.shows && <>Shown: {extra.shows}. </>}
            {cover ? 'Cover: ' : 'Photo: '}
            <a href={source} target="_blank" rel="noopener noreferrer">{credit || 'Wikimedia Commons'}</a>
          </figcaption>
        </figure>
      )}
      <p className="explorer__eyebrow">{p.year} · {p.honor}</p>
      <h3>
        <a href={link} target="_blank" rel="noopener noreferrer">{p.name}</a>
      </h3>
      <p className="explorer__meta">
        {[p.title, p.country, p.birth && `age ${p.year - p.birth}`].filter(Boolean).join(' · ')}
      </p>
      {p.context && <p>{p.context}</p>}
      <p className="explorer__more">
        <a href={link} target="_blank" rel="noopener noreferrer">
          Read about {extra.article || p.name} on Wikipedia
        </a>
      </p>
    </article>
  );
}
