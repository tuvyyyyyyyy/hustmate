import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { supabase } from '../supabase-client';
import { getProfileById } from './profile-service';
import { hangoutMatchScore } from './match-utils';
import { formatHangoutDate } from './date-utils';
import { useLanguage } from './use-language';

const CATEGORIES = [
  'All',
  '☕ Coffee & Chat',
  '📚 Study Buddy',
  '🏸 Sports & Games',
  '🍜 Food & Street Life'
];

const CATEGORY_STYLES = {
  '☕ Coffee & Chat': {
    badge: 'bg-amber-50 text-amber-800 border-amber-200/90',
    dot: 'bg-amber-500',
    accent: 'hover:border-amber-300'
  },
  '📚 Study Buddy': {
    badge: 'bg-blue-50 text-blue-800 border-blue-200/90',
    dot: 'bg-blue-500',
    accent: 'hover:border-blue-300'
  },
  '🏸 Sports & Games': {
    badge: 'bg-emerald-50 text-emerald-800 border-emerald-200/90',
    dot: 'bg-emerald-500',
    accent: 'hover:border-emerald-300'
  },
  '🍜 Food & Street Life': {
    badge: 'bg-rose-50 text-rose-800 border-rose-200/90',
    dot: 'bg-rose-500',
    accent: 'hover:border-rose-300'
  }
};

const getCategoryStyle = (category = '') => {
  for (const [key, style] of Object.entries(CATEGORY_STYLES)) {
    if (category.toLowerCase().includes(key.toLowerCase().replace(/^[^\w]+/, '').trim())) {
      return style;
    }
  }
  return {
    badge: 'bg-purple-50 text-purple-800 border-purple-200/90',
    dot: 'bg-purple-500',
    accent: 'hover:border-purple-300'
  };
};

export default function HangoutsFeed({ user, profileName, profileAvatar, initialPrefill, onClearPrefill }) {
  const { t, language } = useLanguage();
  const [hangouts, setHangouts] = useState([]);
  const [myProfile, setMyProfile] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals
  const [isCreateOpen, setIsCreateOpen] = useState(Boolean(initialPrefill));
  const [selectedHangoutForJoin, setSelectedHangoutForJoin] = useState(null);
  const [joinedHangoutIds, setJoinedHangoutIds] = useState(new Set());

  // Form states
  const [title, setTitle] = useState(initialPrefill?.title || '');
  const [category, setCategory] = useState(initialPrefill?.category || '☕ Coffee & Chat');
  const [location, setLocation] = useState(initialPrefill?.location || '');
  const [time, setTime] = useState('');
  const [minTime] = useState(() => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16));
  const [description, setDescription] = useState(initialPrefill?.description || '');
  const [publishing, setPublishing] = useState(false);
  const [joining, setJoining] = useState(false);
  const [editingHangoutId, setEditingHangoutId] = useState(null);

  const handleCloseCreateModal = () => {
    setIsCreateOpen(false);
    setEditingHangoutId(null);
    setTitle('');
    setCategory('☕ Coffee & Chat');
    setLocation('');
    setTime('');
    setDescription('');
    if (onClearPrefill) onClearPrefill();
  };

  const handleEditHangout = (item) => {
    setEditingHangoutId(item.id);
    setTitle(item.title || '');
    setCategory(item.category || '☕ Coffee & Chat');
    setLocation(item.location || '');
    setDescription(item.description || '');
    const date = new Date(item.time);
    setTime(Number.isNaN(date.getTime()) ? '' : new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16));
    setIsCreateOpen(true);
  };

  const handleDeleteHangout = async (item) => {
    if (!window.confirm(`Delete "${item.title}" and its join requests?`)) return;
    const { error: participantError } = await supabase.from('hangout_participants').delete().eq('hangout_id', item.id).eq('host_id', user.id);
    if (participantError) return toast.error(participantError.message);
    const { error } = await supabase.from('hangouts').delete().eq('id', item.id).eq('user_id', user.id);
    if (error) return toast.error(error.message);
    toast.success('Hangout deleted.');
    await fetchHangouts();
    await loadCommunityState();
  };

  // Join message
  const [joinMessage, setJoinMessage] = useState("Hi! I'd love to join this hangout. Count me in!");

  // Current logged in user full name
  const currentUserName =
    profileName ||
    user?.user_metadata?.full_name ||
    user?.email?.split('@')[0] ||
    'HUST Student';

  const currentUserAvatar =
    profileAvatar ||
    user?.user_metadata?.avatar_url ||
    `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(currentUserName)}`;

  const loadCommunityState = useCallback(async () => {
    const [{ data: joined, error: joinError }, { data: notices, error: noticeError }] = await Promise.all([
      supabase.from('hangout_participants').select('*').or(`user_id.eq.${user.id},host_id.eq.${user.id}`),
      supabase.from('notifications').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(20)
    ]);
    if (!joinError) {
      setParticipants(joined || []);
      setJoinedHangoutIds(new Set((joined || []).filter((row) => row.user_id === user.id).map((row) => row.hangout_id)));
    }
    if (!noticeError) setNotifications(notices || []);
  }, [user.id]);

  useEffect(() => {
    getProfileById(user.id).then(({ data }) => setMyProfile(data));
    Promise.resolve().then(loadCommunityState);
    const channel = supabase.channel(`hangout-updates-${user.id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'notifications', filter: `user_id=eq.${user.id}` }, loadCommunityState)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'hangout_participants', filter: `host_id=eq.${user.id}` }, loadCommunityState)
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [user.id, loadCommunityState]);

  // Fetch hangouts from Supabase
  const fetchHangouts = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('hangouts')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching hangouts from Supabase:', error.message);
        toast.error('Failed to load hangouts feed');
      } else {
        setHangouts(data || []);
      }
    } catch (err) {
      console.error('Fetch hangouts exception:', err);
      toast.error('Could not connect to server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;
    async function loadInitial() {
      try {
        const { data, error } = await supabase
          .from('hangouts')
          .select('*')
          .order('created_at', { ascending: false });

        if (!isMounted) return;
        if (error) {
          console.error('Error fetching hangouts from Supabase:', error.message);
          toast.error('Failed to load hangouts feed');
        } else {
          setHangouts(data || []);
        }
      } catch (err) {
        if (!isMounted) return;
        console.error('Fetch hangouts exception:', err);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadInitial();

    return () => {
      isMounted = false;
    };
  }, []);

  // Filter logic
  const filteredHangouts = hangouts.filter((item) => {
    const itemCat = (item.category || '').toLowerCase();
    const selCat = selectedCategory.toLowerCase();

    let matchesCategory = true;
    if (selectedCategory !== 'All') {
      const cleanKeyword = selCat.replace(/^[^\w]+/, '').trim();
      matchesCategory = itemCat.includes(cleanKeyword);
    }

    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      item.title?.toLowerCase().includes(q) ||
      item.description?.toLowerCase().includes(q) ||
      item.location?.toLowerCase().includes(q) ||
      item.user_name?.toLowerCase().includes(q);

    return matchesCategory && matchesSearch;
  }).sort((a, b) => {
    const byMatch = hangoutMatchScore(myProfile, b) - hangoutMatchScore(myProfile, a);
    return byMatch || new Date(b.created_at || 0) - new Date(a.created_at || 0);
  });

  // Handle Publish new hangout
  const handlePublish = async (e) => {
    e.preventDefault();

    if (!title.trim()) {
      toast.error('Please enter a hangout title');
      return;
    }
    if (!category) {
      toast.error('Please select a category');
      return;
    }
    if (!location.trim()) {
      toast.error('Please enter a location');
      return;
    }
    if (!time.trim()) {
      toast.error('Please specify the date and time');
      return;
    }
    if (!description.trim()) {
      toast.error('Please provide a short description');
      return;
    }

    setPublishing(true);
    try {
      // Generate a client-side UUID to fulfill table not-null constraint on id
      const newPostId =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
              const r = (Math.random() * 16) | 0;
              const v = c === 'x' ? r : (r & 0x3) | 0x8;
              return v.toString(16);
            });

      const newPost = {
        id: newPostId,
        title: title.trim(),
        category,
        location: location.trim(),
        time: new Date(time).toISOString(),
        description: description.trim(),
        user_id: user?.id || null,
        user_name: currentUserName
      };

      const { error } = editingHangoutId
        ? await supabase.from('hangouts').update({ title: newPost.title, category: newPost.category, location: newPost.location, time: newPost.time, description: newPost.description }).eq('id', editingHangoutId).eq('user_id', user.id)
        : await supabase.from('hangouts').insert([newPost]);

      if (error) {
        console.error('Error inserting hangout:', error.message);
        toast.error(`Publish failed: ${error.message}`);
      } else {
        toast.success(editingHangoutId ? 'Hangout updated.' : 'Hangout posted successfully! 🎉');
        // Reset form & close
        setTitle('');
        setCategory('☕ Coffee & Chat');
        setLocation('');
        setTime('');
        setDescription('');
        handleCloseCreateModal();

        // Auto reload list
        await fetchHangouts();
        await loadCommunityState();
      }
    } catch (err) {
      console.error('Publish exception:', err);
      toast.error('An unexpected error occurred while publishing.');
    } finally {
      setPublishing(false);
    }
  };

  // Handle Join Hangout confirm
  const handleConfirmJoin = async () => {
    if (!selectedHangoutForJoin) return;
    setJoining(true);
    const { error } = await supabase.from('hangout_participants').insert({
      hangout_id: selectedHangoutForJoin.id,
      host_id: selectedHangoutForJoin.user_id,
      user_id: user.id,
      participant_name: currentUserName,
      message: joinMessage.trim(),
      status: 'pending'
    });
    setJoining(false);
    if (error) return toast.error(`Could not join: ${error.message}`);
    toast.success('Request sent to the activity creator.');
    setSelectedHangoutForJoin(null);
    await loadCommunityState();
  };

  const handleParticipant = async (participant, status) => {
    const { error } = await supabase.from('hangout_participants').update({ status }).eq('id', participant.id).eq('host_id', user.id);
    if (error) return toast.error(error.message);
    toast.success(status === 'approved' ? 'Participant approved.' : 'Request declined.');
    await loadCommunityState();
  };

  return (
    <div className="space-y-6 pb-12">
      {/* 1. Header Banner */}
      <div className="bg-gradient-to-br from-red-700 via-red-800 to-rose-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        {/* Decorative background shapes */}
        <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-white/5 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute right-20 top-2 w-32 h-32 bg-amber-400/10 rounded-full blur-xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm text-xs font-medium text-red-100 mb-3 border border-white/10">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>HUST Student Activity Hub</span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white mb-2">
              {t('HUST Hangouts')}
            </h1>
            <p className="text-red-100 text-sm sm:text-base leading-relaxed font-normal">
              {t('Find companions for coffee, study sessions, sports, and city walks.')}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={fetchHangouts}
              disabled={loading}
              title="Refresh hangouts"
              className="p-3 bg-white/10 hover:bg-white/20 active:scale-95 text-white rounded-2xl border border-white/20 transition cursor-pointer backdrop-blur-sm"
            >
              <svg
                className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                />
              </svg>
            </button>

            <button
              type="button"
              onClick={() => setIsCreateOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-3.5 bg-white text-red-700 hover:bg-red-50 active:scale-95 font-bold text-sm sm:text-base rounded-2xl shadow-lg hover:shadow-xl transition-all duration-150 cursor-pointer"
            >
              <span className="text-lg leading-none font-black">+</span>
              <span>{t('Post a Hangout')}</span>
            </button>
          </div>
        </div>
      </div>

      {(notifications.length > 0 || hangouts.some((item) => item.user_id === user.id)) && <section className="grid md:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border p-4 space-y-2">
          <h2 className="font-bold text-slate-900">{t('Notifications')} {notifications.some((item) => !item.read_at) && <span className="text-red-600">●</span>}</h2>
          {notifications.length === 0 ? <p className="text-sm text-slate-500">{t('No notifications yet.')}</p> : notifications.map((notice) => <div key={notice.id} className="text-sm border-t pt-2 flex items-center justify-between gap-3"><span>{notice.message}</span><button type="button" onClick={async () => { await supabase.from('notifications').update({ read_at: new Date().toISOString() }).eq('id', notice.id); loadCommunityState(); }} className="text-xs text-red-700">{notice.read_at ? '' : 'Mark read'}</button></div>)}
        </div>
        <div className="bg-white rounded-2xl border p-4 space-y-3">
          <h2 className="font-bold text-slate-900">{t('My Hangouts')}</h2>
          {hangouts.filter((item) => item.user_id === user.id).map((item) => <div key={item.id} className="border-t pt-2"><div className="flex justify-between gap-2"><h3 className="text-sm font-semibold">{item.title}</h3><div className="flex gap-2 text-xs"><button onClick={() => handleEditHangout(item)} className="text-red-700">{t('Edit')}</button><button onClick={() => handleDeleteHangout(item)} className="text-red-700">{t('Delete')}</button></div></div>{participants.filter((row) => row.hangout_id === item.id).map((row) => <div key={row.id} className="flex flex-wrap gap-2 items-center text-xs py-1"><span>{row.participant_name}: {row.message || 'Wants to join'} · {row.status}</span>{row.status === 'pending' && <><button onClick={() => handleParticipant(row, 'approved')} className="text-green-700 font-semibold">{t('Approve')}</button><button onClick={() => handleParticipant(row, 'declined')} className="text-red-700 font-semibold">{t('Decline')}</button></>}</div>)}</div>)}
        </div>
      </section>}

      {/* 2. Category Filters & Search */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200/80 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
          {CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`whitespace-nowrap px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer active:scale-95 ${
                  isActive
                    ? 'bg-red-600 text-white shadow-md shadow-red-200'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Quick Search */}
        <div className="relative min-w-[220px]">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('Search activities, place...')}
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition"
          />
          <svg
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs cursor-pointer"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* 3. Hangouts Feed Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm animate-pulse space-y-4"
            >
              <div className="flex justify-between items-center">
                <div className="h-6 w-24 bg-slate-200 rounded-full" />
                <div className="h-4 w-16 bg-slate-200 rounded" />
              </div>
              <div className="h-5 w-3/4 bg-slate-200 rounded" />
              <div className="space-y-2">
                <div className="h-3 w-full bg-slate-100 rounded" />
                <div className="h-3 w-5/6 bg-slate-100 rounded" />
              </div>
              <div className="pt-3 border-t border-slate-100 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-slate-200" />
                  <div className="h-3 w-20 bg-slate-200 rounded" />
                </div>
                <div className="h-8 w-24 bg-slate-200 rounded-xl" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredHangouts.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 text-center border border-slate-200/80 shadow-sm max-w-md mx-auto my-8">
          <div className="w-16 h-16 bg-red-50 text-red-600 rounded-2xl flex items-center justify-center mx-auto mb-4 text-3xl shadow-sm">
            ☕
          </div>
          <h3 className="text-lg font-bold text-slate-800 mb-1">{t('No hangouts found')}</h3>
          <p className="text-sm text-slate-500 mb-6">
            {searchQuery || selectedCategory !== 'All'
              ? 'Try adjusting your filters or search keywords.'
              : 'Be the pioneer! Post the very first hangout and bring HUSTers together.'}
          </p>
          <div className="flex justify-center gap-3">
            {(searchQuery || selectedCategory !== 'All') && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setSearchQuery('');
                }}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition cursor-pointer"
              >
                {t('Clear Filters')}
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsCreateOpen(true)}
              className="px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-xl shadow transition cursor-pointer"
            >
              + {t('Post a Hangout')}
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredHangouts.map((item) => {
            const style = getCategoryStyle(item.category);
            const isJoined = joinedHangoutIds.has(item.id);
            const joinStatus = participants.find((row) => row.hangout_id === item.id && row.user_id === user.id)?.status;
            const hostAvatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(item.user_name || 'HUST')}`;

            return (
              <div
                key={item.id}
                className={`bg-white rounded-2xl p-5 border border-slate-200/90 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between group ${style.accent}`}
              >
                <div className="space-y-3">
                  {/* Category badge */}
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${style.badge}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
                      <span>{item.category || 'Hangout'}</span>
                    </span>

                    {/* Relative date label if available */}
                    {item.created_at && (
                      <span className="text-[11px] text-slate-400 font-medium">
                        {formatHangoutDate(item.created_at, language)}
                      </span>
                    )}
                  </div>

                  {/* Title */}
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-red-700 transition line-clamp-2 leading-snug">
                    {item.title}
                  </h3>

                  {/* Description */}
                  <p className="text-xs sm:text-sm text-slate-600 line-clamp-3 leading-relaxed">
                    {item.description || 'No description provided.'}
                  </p>

                  {/* Time & Location details */}
                  <div className="pt-2 space-y-2 border-t border-slate-100 text-xs text-slate-600">
                    <div className="flex items-center gap-2">
                      <span className="text-sm select-none">🕒</span>
                      <span className="font-medium text-slate-800 truncate" title={item.time}>
                        {formatHangoutDate(item.time, language) || 'Flexible'}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-sm select-none">📍</span>
                      <span className="font-medium text-slate-800 truncate" title={item.location}>
                        {item.location || 'HUST Campus'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card Footer: Host & Join Button */}
                <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={hostAvatar}
                      alt={item.user_name}
                      className="w-8 h-8 rounded-full border border-slate-200 bg-slate-50 object-cover flex-shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900 truncate">
                        {item.user_name || 'HUST Student'}
                      </p>
                      <p className="text-[10px] text-slate-400 font-medium">Organizer</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => item.user_id && item.user_id !== user.id && !isJoined && setSelectedHangoutForJoin(item)}
                    disabled={!item.user_id || item.user_id === user.id || isJoined}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer flex-shrink-0 active:scale-95 ${
                      isJoined
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-300 hover:bg-emerald-100'
                        : 'bg-red-600 text-white hover:bg-red-700 shadow-sm shadow-red-200'
                    }`}
                  >
                    {!item.user_id ? t('Host unavailable') : item.user_id === user.id ? t('Your activity') : isJoined ? `✓ ${joinStatus === 'approved' ? t('Approved') : joinStatus === 'declined' ? t('Declined') : t('Requested')}` : t("I'm Interested / Join")}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 4. Modal: Create New Hangout */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-slate-100 relative max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 bg-red-100 text-red-700 rounded-xl flex items-center justify-center text-xl font-bold">
                  ✨
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-900">{editingHangoutId ? t('Edit Hangout') : t('Post a Hangout')}</h2>
                  <p className="text-xs text-slate-500">Invite peers to meet, study or chill</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCloseCreateModal}
                className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100 transition cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Posting as banner */}
            <div className="my-4 px-3.5 py-2.5 bg-slate-50 rounded-xl border border-slate-200/80 flex items-center gap-3">
              <img
                src={currentUserAvatar}
                alt="Your avatar"
                className="w-7 h-7 rounded-full border border-slate-200 bg-white object-cover"
              />
              <div className="text-xs">
                <span className="text-slate-500">Posting as: </span>
                <span className="font-semibold text-slate-800">{currentUserName}</span>
              </div>
            </div>

            {/* Create Form */}
            <form onSubmit={handlePublish} className="space-y-4">
              {/* Title */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Afternoon Coffee & Coding Sprint"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition"
                />
              </div>

              {/* Category */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Category <span className="text-red-500">*</span>
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition cursor-pointer"
                >
                  <option value="☕ Coffee & Chat">☕ Coffee & Chat</option>
                  <option value="📚 Study Buddy">📚 Study Buddy</option>
                  <option value="🏸 Sports & Games">🏸 Sports & Games</option>
                  <option value="🍜 Food & Street Life">🍜 Food & Street Life</option>
                </select>
              </div>

              {/* Time & Location Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Time */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Time <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm select-none">
                      🕒
                    </span>
                    <input
                      type="datetime-local"
                      required
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      min={editingHangoutId ? undefined : minTime}
                      className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition"
                    />
                  </div>
                </div>

                {/* Location */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Location <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm select-none">
                      📍
                    </span>
                    <input
                      type="text"
                      required
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="e.g. Ta Quang Buu Library"
                      className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition"
                    />
                  </div>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows="3"
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Share more details about the plan, who you're looking for, or what to bring..."
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition leading-relaxed"
                />
              </div>

              {/* Action Buttons */}
              <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={handleCloseCreateModal}
                  disabled={publishing}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={publishing}
                  className="px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 active:scale-95 text-white text-xs sm:text-sm font-semibold shadow-md shadow-red-200 transition cursor-pointer disabled:opacity-60 flex items-center gap-2"
                >
                  {publishing ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Publishing...</span>
                    </>
                  ) : (
                    <span>{editingHangoutId ? t('Save Changes') : t('Publish Hangout')}</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. Modal / Popup: I'm Interested / Join Hangout */}
      {selectedHangoutForJoin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 relative">
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="text-xl">🤝</span>
                <h3 className="text-base font-bold text-slate-900">{t('Join this Hangout')}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedHangoutForJoin(null)}
                className="w-7 h-7 flex items-center justify-center text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100 transition cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Hangout Summary */}
            <div className="my-4 p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                  getCategoryStyle(selectedHangoutForJoin.category).badge
                }`}
              >
                {selectedHangoutForJoin.category}
              </span>
              <h4 className="font-bold text-slate-900 text-sm sm:text-base leading-snug">
                {selectedHangoutForJoin.title}
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                {selectedHangoutForJoin.description}
              </p>

              <div className="pt-2 text-xs text-slate-700 space-y-1">
                <div className="flex items-center gap-1.5">
                  <span>🕒</span>
                  <span className="font-medium">{selectedHangoutForJoin.time}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span>📍</span>
                  <span className="font-medium">{selectedHangoutForJoin.location}</span>
                </div>
              </div>
            </div>

            {/* Host info */}
            <div className="flex items-center gap-3 p-3 bg-red-50/60 rounded-xl border border-red-100 mb-4">
              <img
                src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(
                  selectedHangoutForJoin.user_name || 'HUST'
                )}`}
                alt="Host avatar"
                className="w-9 h-9 rounded-full border border-red-200 bg-white object-cover"
              />
              <div className="text-xs">
                <p className="font-bold text-slate-900">{selectedHangoutForJoin.user_name}</p>
                <p className="text-[11px] text-red-700 font-medium">Activity Organizer</p>
              </div>
            </div>

            {/* Quick Greeting message */}
            <div className="mb-4">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Message to Organizer:
              </label>
              <textarea
                rows="2"
                value={joinMessage}
                onChange={(e) => setJoinMessage(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition"
              />
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setSelectedHangoutForJoin(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={handleConfirmJoin}
                disabled={joining}
                className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 active:scale-95 text-white text-xs font-semibold shadow-md shadow-red-200 transition cursor-pointer flex items-center gap-1.5"
              >
                <span>{t('Confirm & Connect')}</span>
                <span>🚀</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
