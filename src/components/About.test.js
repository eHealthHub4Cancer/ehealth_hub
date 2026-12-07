import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import About from './About';
import { getSabMembers } from './api';
jest.mock('./api', () => ({ getSabMembers: jest.fn() }));
jest.mock('aos', () => ({ init: jest.fn() }));
beforeEach(() => {
  localStorage.clear();
  window.matchMedia = jest.fn(() => ({ matches: false, addEventListener: jest.fn(), removeEventListener: jest.fn() }));
  window.IntersectionObserver = jest.fn(() => ({ observe: jest.fn(), disconnect: jest.fn() }));
});
const mount = () => render(<MemoryRouter><About /></MemoryRouter>);
test('loads members from the API and creates pagination for every group of three', async () => {
  getSabMembers.mockResolvedValue(Array.from({ length: 10 }, (_, id) => ({ id, name: `SAB member ${id}`, description: 'API affiliation', profile_url: id === 0 ? 'https://example.org/' : '' })));
  mount();
  expect(screen.getByRole('status').textContent).toContain('Loading');
  await screen.findByText('SAB member 9');
  expect(screen.getByRole('link', { name: /SAB member 0/ }).getAttribute('href')).toBe('https://example.org/');
  fireEvent.click(screen.getByRole('button', { name: 'Show advisory board page 4' }));
  expect(screen.getByText('SAB member 9').closest('.advisory-member').className).not.toContain('advisory-page-hidden');
  expect(screen.getByText('Page 4 of 4')).toBeTruthy();
});
test('allows retry after an API failure', async () => {
  getSabMembers.mockRejectedValueOnce(new Error('Offline')).mockResolvedValueOnce([]);
  mount();
  await screen.findByRole('alert');
  fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
  await screen.findByText('Advisory board members will be listed here soon.');
  expect(screen.queryByRole('alert')).toBeNull();
});
test('does not show pagination for a single group', async () => {
  getSabMembers.mockResolvedValue([{ id: 1, name: 'Only member', description: 'Researcher', profile_url: '' }]);
  mount();
  await screen.findByText('Only member');
  await waitFor(() => expect(screen.queryByRole('navigation', { name: 'Advisory board pages' })).toBeNull());
});

test('shows the maintenance message for a missing SAB endpoint and recovers on retry', async () => {
  getSabMembers.mockRejectedValueOnce(new Error('HTTP error! Status: 404')).mockResolvedValueOnce([
    { id: 1, name: 'Available member', description: 'Researcher', profile_url: '' },
  ]);
  mount();
  await screen.findByText('A little update behind the scenes');
  fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
  await screen.findByText('Available member');
  expect(screen.queryByRole('alert')).toBeNull();
});
