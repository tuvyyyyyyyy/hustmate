import test from 'node:test';
import assert from 'node:assert/strict';
import { matchDetails, hangoutMatchScore } from '../src/match-utils.js';
import { formatHangoutDate } from '../src/date-utils.js';

test('matching uses shared interests, goals and languages without case sensitivity', () => {
  const mine = { interests: ['Robotics', 'Coffee'], connection_goals: ['Study Buddy'], languages: ['Vietnamese', 'English'] };
  const peer = { interests: 'robotics, Badminton', connection_goals: ['study buddy'], languages: ['English'] };
  assert.deepEqual(matchDetails(mine, peer), {
    interests: ['robotics'], goals: ['Study Buddy'], languages: ['English'], score: 6
  });
});

test('hangout relevance prefers matching interests and handles empty profiles', () => {
  const post = { title: 'Coffee and robotics meetup', category: 'Coffee', description: 'Bring your project' };
  assert.equal(hangoutMatchScore({ interests: ['Coffee', 'Robotics'] }, post), 2);
  assert.equal(hangoutMatchScore(null, post), 0);
});

test('hangout dates render consistently in Vietnam time', () => {
  assert.equal(formatHangoutDate('2026-12-08T08:00:00Z', 'vi'), '15:00 8 thg 12, 2026');
  assert.equal(formatHangoutDate('unstructured date'), 'unstructured date');
});
