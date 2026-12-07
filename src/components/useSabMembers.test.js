import React from 'react';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import useSabMembers from './useSabMembers';
import { getSabMembers } from './api';
jest.mock('./api', () => ({ getSabMembers: jest.fn() }));
const oldMembers = [{ id: 1, name: 'Existing member' }];
const updatedMembers = [...oldMembers, { id: 2, name: 'New member' }];
function Board() {
  const { members, loading, error, retry } = useSabMembers();
  return <><p>{members.map(member => member.name).join(', ')}</p>{loading && <span>Loading</span>}{error && <span>{error}</span>}<button onClick={retry}>Retry</button></>;
}
const cache = age => localStorage.setItem('sab_members_cache', JSON.stringify({ timestamp: Date.now() - age, data: oldMembers }));
beforeEach(() => {
  jest.useFakeTimers(); localStorage.clear(); jest.clearAllMocks(); getSabMembers.mockResolvedValue(updatedMembers);
  Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'visible' });
});
afterEach(() => { cleanup(); jest.useRealTimers(); });

test('shows cached members immediately and refreshes without a loading screen', async () => {
  cache(120000); let resolve;
  getSabMembers.mockReturnValue(new Promise(done => { resolve = done; })); render(<Board />);
  expect(screen.getByText('Existing member')).toBeTruthy(); expect(screen.queryByText('Loading')).toBeNull();
  fireEvent.focus(window); expect(getSabMembers).toHaveBeenCalledTimes(1);
  await act(async () => resolve(updatedMembers));
  expect(screen.getByText(/New member/)).toBeTruthy();
  expect(JSON.parse(localStorage.getItem('sab_members_cache')).data).toEqual(updatedMembers);
});
test('throttles focus checks and refreshes once per minute', async () => {
  cache(10000); render(<Board />); fireEvent.focus(window);
  expect(getSabMembers).not.toHaveBeenCalled();
  await act(async () => jest.advanceTimersByTime(60000));
  expect(getSabMembers).toHaveBeenCalledTimes(1);
  fireEvent.focus(window); expect(getSabMembers).toHaveBeenCalledTimes(1);
});
test('keeps cached members when refreshing fails', async () => {
  cache(120000); getSabMembers.mockRejectedValue(new Error('HTTP error! Status: 404')); render(<Board />);
  await act(async () => {});
  expect(screen.getByText('Existing member')).toBeTruthy(); expect(screen.queryByText('unavailable')).toBeNull();
});
test('skips hidden tabs, checks on return, and removes listeners on unmount', async () => {
  cache(10000); const view = render(<Board />);
  Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'hidden' });
  await act(async () => jest.advanceTimersByTime(60000)); expect(getSabMembers).not.toHaveBeenCalled();
  Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'visible' });
  fireEvent(document, new Event('visibilitychange')); await act(async () => {});
  expect(getSabMembers).toHaveBeenCalledTimes(1);
  view.unmount(); act(() => jest.advanceTimersByTime(60000)); fireEvent.focus(window);
  expect(getSabMembers).toHaveBeenCalledTimes(1);
});
test('retry bypasses the throttle after an initial failure', async () => {
  getSabMembers.mockRejectedValueOnce(new Error('Offline')).mockResolvedValueOnce(updatedMembers);
  render(<Board />); await act(async () => {});
  expect(screen.getByText('error')).toBeTruthy();
  fireEvent.click(screen.getByText('Retry')); await act(async () => {});
  expect(screen.getByText(/New member/)).toBeTruthy(); expect(getSabMembers).toHaveBeenCalledTimes(2);
});
test('ignores malformed or expired cache', async () => {
  cache(4 * 60 * 60 * 1000); render(<Board />); await act(async () => {});
  expect(getSabMembers).toHaveBeenCalledTimes(1); expect(screen.getByText(/New member/)).toBeTruthy();
});
