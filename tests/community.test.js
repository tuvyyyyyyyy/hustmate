import test from 'node:test';
import assert from 'node:assert/strict';
import { matchDetails, hangoutMatchScore } from '../src/match-utils.js';
import { formatHangoutDate } from '../src/date-utils.js';
import { generateBuddyReply } from '../src/gemini-client.js';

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

test('AI Buddy makes one request to Flash-Lite for a short answer', async () => {
  const urls = [];
  const answer = await generateBuddyReply('Where is campus?', 'test-key', {
    fetchImpl: async (url, options) => {
      urls.push(url);
      assert.equal(options.headers['x-goog-api-key'], 'test-key');
      assert.equal(JSON.parse(options.body).generationConfig.thinkingConfig.thinkingLevel, 'minimal');
      return { ok: true, status: 200, json: async () => ({ candidates: [{ content: { parts: [{ text: 'Near Ta Quang Buu.' }] } }] }) };
    }
  });
  assert.equal(answer, 'Near Ta Quang Buu.');
  assert.equal(urls.length, 1);
  assert.ok(urls[0].includes('gemini-3.5-flash-lite'));
});

test('AI Buddy does not retry authentication errors', async () => {
  let calls = 0;
  await assert.rejects(
    generateBuddyReply('Hello', 'bad-key', { fetchImpl: async () => {
      calls += 1;
      return { ok: false, status: 403, json: async () => ({ error: { code: 403 } }) };
    } }),
    /API configuration/
  );
  assert.equal(calls, 1);
});

test('AI Buddy stops a slow request promptly', async () => {
  await assert.rejects(
    generateBuddyReply('Hello', 'test-key', {
      timeoutMs: 5,
      fetchImpl: (_, options) => new Promise((_, reject) => {
        options.signal.addEventListener('abort', () => reject(new Error('aborted')));
      })
    }),
    /took too long/
  );
});
