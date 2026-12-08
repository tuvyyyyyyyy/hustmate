import { supabase } from '../supabase-client';
export { parseTags } from './tags';

// The editable users row wins over a legacy profiles row with the same id.
const mergeProfiles = (legacy, users) => {
  const map = new Map((legacy || []).filter((row) => row?.id).map((row) => [row.id, row]));
  (users || []).filter((row) => row?.id).forEach((row) => map.set(row.id, { ...map.get(row.id), ...row }));
  return [...map.values()];
};

export async function getAllProfiles() {
  try {
    const [users, legacy] = await Promise.all([
      supabase.from('users').select('*'), supabase.from('profiles').select('*')
    ]);
    if (users.error && legacy.error) return { data: [], error: users.error };
    return { data: mergeProfiles(legacy.data, users.data), error: null };
  } catch (err) {
    console.error('Exception in getAllProfiles:', err);
    return { data: [], error: err };
  }
}

/**
 * Fetch profiles for a given list of user IDs.
 */
export async function getProfilesByIds(ids) {
  if (!ids || ids.length === 0) {
    return { data: [], error: null };
  }

  // Remove duplicates and falsy values
  const uniqueIds = Array.from(new Set(ids.filter(Boolean)));
  if (uniqueIds.length === 0) {
    return { data: [], error: null };
  }

  try {
    const [users, legacy] = await Promise.all([
      supabase.from('users').select('*').in('id', uniqueIds),
      supabase.from('profiles').select('*').in('id', uniqueIds)
    ]);
    if (users.error && legacy.error) return { data: [], error: users.error };
    return { data: mergeProfiles(legacy.data, users.data), error: null };
  } catch (err) {
    console.error('Exception in getProfilesByIds:', err);
    return { data: [], error: err };
  }
}

/**
 * Fetch a single profile by ID.
 */
export async function getProfileById(id) {
  if (!id) return { data: null, error: new Error('User ID is required') };

  try {
    const [users, legacy] = await Promise.all([
      supabase.from('users').select('*').eq('id', id).maybeSingle(),
      supabase.from('profiles').select('*').eq('id', id).maybeSingle()
    ]);
    if (users.error && legacy.error) return { data: null, error: users.error };
    return { data: users.data ? { ...legacy.data, ...users.data } : legacy.data, error: null };
  } catch (err) {
    console.error('Exception in getProfileById:', err);
    return { data: null, error: err };
  }
}

/**
 * Helper to parse availability object/array/string
 */
export const parseAvailability = (val) => {
  if (!val) return [];
  if (Array.isArray(val)) return val;
  if (typeof val === 'object') {
    const items = [];
    if (Array.isArray(val.days)) items.push(...val.days);
    if (Array.isArray(val.time_slots)) items.push(...val.time_slots);
    if (val.preferred_mode) items.push(val.preferred_mode);
    if (items.length > 0) return items;
    return Object.values(val).filter((v) => typeof v === 'string');
  }
  if (typeof val === 'string') {
    try {
      const parsed = JSON.parse(val);
      if (Array.isArray(parsed)) return parsed;
      if (typeof parsed === 'object') return parseAvailability(parsed);
    } catch {
      // Not JSON
    }
    return val.split(',').map((s) => s.trim()).filter(Boolean);
  }
  return [];
};

/**
 * Format user role into a friendly display string in English
 */
export const formatRole = (role) => {
  if (!role) return 'HUST Student';
  const lower = role.toLowerCase();
  if (lower === 'local') return 'Local Student 🇻🇳';
  if (lower === 'international' || lower === 'exchange') return 'Exchange Student 🌏';
  if (lower === 'mentor') return 'Peer Mentor 🎓';
  if (lower === 'student') return 'HUST Student 🇻🇳';
  return role.charAt(0).toUpperCase() + role.slice(1);
};

/**
 * Relative time formatter in English
 */
export const formatTimeAgo = (dateStr) => {
  if (!dateStr) return 'Recently';
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const diffSec = Math.floor(diffMs / 1000);
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour}h ago`;
  const diffDays = Math.floor(diffHour / 24);
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays}d ago`;
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};
