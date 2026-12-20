import React from 'react';
import './App.css';
import Table from './Table';
import Feature from './Feature';
import Visualizations from './charts/Visualizations';
import CollapsibleCard from './charts/CollapsibleCard';
import YearExplorer from './YearExplorer';
import peopleData from './data/people.json';
let people = peopleData;

class App extends React.Component {
  render() {
    const years = people.map((p) => Number(p.year)).filter(Boolean);
    const firstYear = Math.min(...years);
    const lastYear = Math.max(...years);
    const latest = people.find((p) => Number(p.year) === lastYear);

    return (
      <div className="App">
        <header className="masthead">
          <h1 className="logo">TIME</h1>
          <p className="masthead__subtitle">Person of the Year</p>
          <hr className="masthead__rule" />
          <p className="masthead__meta">
            Every honoree, {firstYear}–{lastYear} ·{' '}
            <strong>{people.length}</strong> entries · sortable
          </p>
        </header>
        <main>
          <Feature person={latest} />
          <Visualizations />
          <div className="table-wrap">
            <CollapsibleCard title={`Every honoree (${people.length})`} sub="Tap a column heading to sort." defaultOpen={false}>
              <Table people={people} />
            </CollapsibleCard>
          </div>
          <YearExplorer people={people} />
        </main>
      </div>
    );
  }
}

export default App;
