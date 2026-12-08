import { parseTags } from './tags.js';

const normalize = (value) => String(value || '').trim().toLocaleLowerCase();

export function sharedInterests(a, b) {
  const mine = new Set(parseTags(a?.interests).map(normalize));
  return parseTags(b?.interests).filter((tag) => mine.has(normalize(tag)));
}

export function matchDetails(a, b) {
  const interests = sharedInterests(a, b);
  const goals = parseTags(a?.connection_goals).filter((tag) =>
    parseTags(b?.connection_goals).some((other) => normalize(other) === normalize(tag))
  );
  const languages = parseTags(a?.languages).filter((tag) =>
    parseTags(b?.languages).some((other) => normalize(other) === normalize(tag))
  );
  return { interests, goals, languages, score: interests.length * 3 + goals.length * 2 + languages.length };
}

export function hangoutMatchScore(profile, hangout) {
  const tags = parseTags(profile?.interests).map(normalize);
  const searchable = normalize(`${hangout.category || ''} ${hangout.title || ''} ${hangout.description || ''}`);
  return tags.reduce((score, tag) => score + (tag && searchable.includes(tag) ? 1 : 0), 0);
}
