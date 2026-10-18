import { supabase } from '../supabase-client';

/**
 * Fetch profiles from 'profiles' table with automatic fallback to 'users' table
 * if 'profiles' table does not exist in the Supabase schema cache.
 */
export async function getAllProfiles() {
  try {
    const { data, error } = await supabase.from('profiles').select('*');
    if (!error) return { data: data || [], error: null };

    // Fallback to 'users' table if 'profiles' table is not found
    if (error.code === 'PGRST205' || error.message?.includes('not find the table') || error.code === '42P01') {
      const fallback = await supabase.from('users').select('*');
      return { data: fallback.data || [], error: fallback.error };
    }
    return { data: [], error };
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
    const { data, error } = await supabase.from('profiles').select('*').in('id', uniqueIds);
    if (!error) return { data: data || [], error: null };

    if (error.code === 'PGRST205' || error.message?.includes('not find the table') || error.code === '42P01') {
      const fallback = await supabase.from('users').select('*').in('id', uniqueIds);
      return { data: fallback.data || [], error: fallback.error };
    }
    return { data: [], error };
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
    const { data, error } = await supabase.from('profiles').select('*').eq('id', id).maybeSingle();
    if (!error) return { data, error: null };

    if (error.code === 'PGRST205' || error.message?.includes('not find the table') || error.code === '42P01') {
      const fallback = await supabase.from('users').select('*').eq('id', id).maybeSingle();
      return { data: fallback.data, error: fallback.error };
    }
    return { data: null, error };
  } catch (err) {
    console.error('Exception in getProfileById:', err);
    return { data: null, error: err };
  }
}

/**
 * Helper to parse tag strings/arrays
 */
export const parseTags = (val) => {
  if (!val) return [];
  if (Array.isArray(val)) return val;
  if (typeof val === 'string') {
    try {
      const parsed = JSON.parse(val);
      if (Array.isArray(parsed)) return parsed;
    } catch {
      // Not JSON
    }
    return val.split(',').map((s) => s.trim()).filter(Boolean);
  }
  return [];
};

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
