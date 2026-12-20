import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import YearExplorer from './YearExplorer';

const people = [
  { year: '1980', honor: 'Man of the year', name: 'Alpha', title: 'First', context: 'A thing', country: 'Iran', birth: '1940' },
  { year: '1981', honor: 'Man of the year', name: 'Bravo', birth: '' },
  { year: '1981', honor: 'Man of the year', name: 'Charlie', birth: '' },
];

const choose = (year) =>
  fireEvent.change(screen.getByRole('combobox', { name: /year/i }), { target: { value: year } });

test('asks for a year before showing anyone', () => {
  render(<YearExplorer people={people} />);
  expect(screen.queryByRole('article')).not.toBeInTheDocument();
});

test('shows everyone honored in the chosen year', () => {
  render(<YearExplorer people={people} />);
  choose('1981');
  expect(screen.getByRole('link', { name: 'Bravo' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Charlie' })).toBeInTheDocument();
  expect(screen.queryByRole('link', { name: 'Alpha' })).not.toBeInTheDocument();
});

test('steps between years and stops at the ends', async () => {
  const user = userEvent.setup();
  render(<YearExplorer people={people} />);
  choose('1980');
  expect(screen.getByRole('button', { name: /previous year/i })).toBeDisabled();
  await user.click(screen.getByRole('button', { name: /next year/i }));
  expect(screen.getByRole('link', { name: 'Bravo' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /next year/i })).toBeDisabled();
});

const photos = {
  '1980|Alpha': { article: 'Alpha Person', photo: 'photos/years/alpha.jpg', source: 'https://commons.wikimedia.org/wiki/File:A.jpg', author: 'Someone', license: 'CC BY 4.0' },
  '1981|Bravo': { article: 'Bravo', photo: 'photos/years/1981-cover.jpg', source: 'https://en.wikipedia.org/wiki/File:B.jpg', cover: true },
};

test('shows a credited portrait and a Wikipedia link', () => {
  render(<YearExplorer people={people} photos={photos} />);
  choose('1980');
  expect(screen.getByRole('img', { name: 'Alpha' })).toHaveAttribute('src', expect.stringContaining('photos/years/alpha.jpg'));
  expect(screen.getByText(/CC BY 4.0/)).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /read about alpha person on wikipedia/i })).toHaveAttribute('href', 'https://en.wikipedia.org/wiki/Alpha_Person');
});

test('labels a cover as a TIME cover, and copes with no picture', () => {
  render(<YearExplorer people={people} photos={photos} />);
  choose('1981');
  expect(screen.getByRole('img', { name: /time cover.*bravo/i })).toBeInTheDocument();
  expect(screen.getAllByRole('img')).toHaveLength(1);
  expect(screen.getByRole('link', { name: 'Charlie' })).toBeInTheDocument();
});
