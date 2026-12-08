import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { supabase } from '../supabase-client';
import { getAllProfiles, getProfileById, parseTags, formatRole } from './profile-service';
import { matchDetails } from './match-utils';
import { useLanguage } from './use-language';

export default function MatchingCard({ user: propUser }) {
  const { t } = useLanguage();
  const [students, setStudents] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const [myProfile, setMyProfile] = useState(null);

  // Fetch candidates from 'profiles' excluding current user and already interacted peers
  useEffect(() => {
    let isMounted = true;

    async function fetchMatchingProfiles() {
      try {
        let authUser = propUser;
        if (!authUser) {
          const { data: { user } } = await supabase.auth.getUser();
          authUser = user;
        }

        if (!authUser) {
          if (isMounted) setLoading(false);
          return;
        }

        // Step A: Query all existing friend_requests involving current user
        const { data: requests, error: reqErr } = await supabase
          .from('friend_requests')
          .select('sender_id, receiver_id, status')
          .or(`sender_id.eq.${authUser.id},receiver_id.eq.${authUser.id}`);

        if (reqErr) {
          console.warn('Notice querying friend_requests:', reqErr.message);
        }

        // Build exclusion set: myself + anyone with pending/accepted/declined request
        const excludedIds = new Set();
        excludedIds.add(authUser.id);

        if (requests && Array.isArray(requests)) {
          requests.forEach((r) => {
            if (r.sender_id) excludedIds.add(r.sender_id);
            if (r.receiver_id) excludedIds.add(r.receiver_id);
          });
        }

        // Step B: Query profiles (from 'profiles' with fallback to 'users')
        const [{ data: allProfiles, error: pErr }, { data: ownProfile }] = await Promise.all([
          getAllProfiles(), getProfileById(authUser.id)
        ]);

        if (!isMounted) return;

        if (pErr) {
          console.error('Error fetching profiles:', pErr);
          setErrorMsg('Could not load peer profiles. Please check your connection.');
          setLoading(false);
          return;
        }

        // Step C: Filter out excluded profiles
        const candidates = (allProfiles || [])
          .filter((p) => p && p.id && !excludedIds.has(p.id))
          .sort((a, b) => matchDetails(ownProfile, b).score - matchDetails(ownProfile, a).score);
        setMyProfile(ownProfile);
        setStudents(candidates);
        setCurrentIndex(0);
        setErrorMsg('');
      } catch (err) {
        console.error('Exception fetching matching candidates:', err);
        if (isMounted) setErrorMsg('Unexpected error loading profiles.');
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    fetchMatchingProfiles();

    return () => {
      isMounted = false;
    };
  }, [propUser, refreshKey]);

  const handleRefresh = () => {
    setLoading(true);
    setRefreshKey((k) => k + 1);
  };

  // Handle Connect or Pass
  const handleAction = async (type) => {
    const targetStudent = students[currentIndex];
    if (!targetStudent || submitting) return;

    if (type === 'pass') {
      toast('Profile skipped.', { icon: '👋' });
      setCurrentIndex((prev) => prev + 1);
      return;
    }

    // Connect Action: insert new record into 'friend_requests'
    setSubmitting(true);
    try {
      let authUser = propUser;
      if (!authUser) {
        const { data: { user } } = await supabase.auth.getUser();
        authUser = user;
      }

      if (!authUser) {
        toast.error('Please sign in to send friend requests!');
        setSubmitting(false);
        return;
      }

      const { error } = await supabase
        .from('friend_requests')
        .insert([
          {
            sender_id: authUser.id,
            receiver_id: targetStudent.id,
            status: 'pending'
          }
        ]);

      if (error) {
        console.error('Error sending friend request:', error.message);
        toast.error(`Could not send request: ${error.message}`);
      } else {
        toast.success(`Friend request sent to ${targetStudent.full_name || 'peer'}!`, {
          icon: '✨'
        });
        // Smoothly move to next card
        setCurrentIndex((prev) => prev + 1);
      }
    } catch (err) {
      console.error('Exception while sending friend request:', err);
      toast.error('An unexpected error occurred.');
    } finally {
      setSubmitting(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="w-full max-w-sm min-h-[460px] bg-white rounded-3xl border border-gray-200/80 shadow-sm flex flex-col items-center justify-center space-y-3 p-8">
        <div className="w-10 h-10 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-slate-500 font-medium text-sm">{t('Loading peer profiles...')}</p>
      </div>
    );
  }

  // Error state
  if (errorMsg) {
    return (
      <div className="w-full max-w-sm min-h-[460px] bg-white rounded-3xl border border-gray-200/80 shadow-sm flex flex-col items-center justify-center text-center p-8 space-y-4">
        <div className="w-14 h-14 bg-red-50 text-red-600 rounded-full flex items-center justify-center text-2xl font-bold">
          ⚠️
        </div>
        <h3 className="text-base font-bold text-gray-900">{t('Failed to load profiles')}</h3>
        <p className="text-xs text-gray-500">{errorMsg}</p>
        <button
          onClick={handleRefresh}
          className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-xl shadow-sm transition cursor-pointer"
        >
          {t('Try Again')}
        </button>
      </div>
    );
  }

  // Empty state: All profiles viewed
  if (!students || students.length === 0 || currentIndex >= students.length) {
    return (
      <div className="w-full max-w-sm min-h-[460px] flex items-center justify-center">
        <div className="bg-white rounded-3xl p-8 max-w-sm w-full text-center shadow-md border border-slate-100">
          <div className="w-16 h-16 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
            ✓
          </div>
          <h2 className="text-xl font-bold text-slate-800 mb-2">{t('All profiles viewed!')}</h2>
          <p className="text-xs text-slate-500 mb-6 leading-relaxed">
            {t('You have connected or viewed all available student peers for now. Check back later or view your pending invitations in Your Profile!')}
          </p>
          <button
            onClick={handleRefresh}
            className="w-full py-3 px-4 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl transition duration-200 cursor-pointer shadow-md shadow-red-200 flex items-center justify-center gap-2"
          >
            <span>🔄</span>
            <span>{t('Refresh Peer List')}</span>
          </button>
        </div>
      </div>
    );
  }

  const currentStudent = students[currentIndex];
  const avatarUrl =
    currentStudent?.avatar_url ||
    `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(
      currentStudent?.full_name || currentStudent?.email || 'HUST'
    )}`;
  const roleLabel = formatRole(currentStudent?.role);
  const interestsList = parseTags(currentStudent?.interests);
  const reasons = matchDetails(myProfile, currentStudent);

  // Render peer profile card
  return (
    <div className="w-full max-w-sm flex flex-col items-center">
      {/* Main Card Container */}
      <div className="w-full bg-white rounded-3xl shadow-lg border border-slate-100 overflow-hidden flex flex-col hover:shadow-xl transition-shadow duration-200">
        {/* Profile Avatar */}
        <div className="relative w-full h-80 bg-slate-100">
          <img
            src={avatarUrl}
            alt={currentStudent.full_name || 'Peer'}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.currentTarget.src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(
                currentStudent.full_name || 'HUST'
              )}`;
            }}
          />
          <div className="absolute top-4 left-4">
            <span
              className={`px-3 py-1 rounded-full text-xs font-semibold tracking-wide backdrop-blur-md shadow-xs ${
                currentStudent.role === 'local' || currentStudent.role === 'student'
                  ? 'bg-blue-600/90 text-white'
                  : 'bg-emerald-600/90 text-white'
              }`}
            >
              {roleLabel}
            </span>
          </div>

          {/* Remaining counter badge */}
          <div className="absolute top-4 right-4">
            <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-black/50 text-white backdrop-blur-md">
              {currentIndex + 1} / {students.length}
            </span>
          </div>
        </div>

        {/* Student Information */}
        <div className="p-6 flex flex-col gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 leading-tight">
              {currentStudent.full_name || 'HUST Student'}
            </h1>
            {currentStudent.faculty ? (
              <p className="text-xs text-red-700 font-medium mt-1 flex items-center gap-1">
                <span>🎓</span>
                <span>{currentStudent.faculty}</span>
              </p>
            ) : currentStudent.email ? (
              <p className="text-xs text-slate-400 mt-1">{currentStudent.email}</p>
            ) : null}
          </div>

          <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-100 italic">
            &ldquo;{currentStudent.bio || 'Passionate about cultural exchange and learning together.'}&rdquo;
          </p>

          {/* Interests & Skills Tags */}
          {interestsList.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {interestsList.slice(0, 4).map((tag, i) => (
                <span
                  key={i}
                  className="text-[10px] bg-red-50 text-red-700 border border-red-100 px-2.5 py-0.5 rounded-full font-medium"
                >
                  ✨ {tag}
                </span>
              ))}
            </div>
          )}

          <div className="rounded-xl border border-red-100 bg-red-50 p-3 text-xs text-slate-700">
            <p className="font-bold text-red-700 mb-1">{t('Why you match')}</p>
            {reasons.score > 0 ? (
              <div className="space-y-1">
                {reasons.interests.length > 0 && <p>{t('Shared interests')}: {reasons.interests.join(', ')}</p>}
                {reasons.goals.length > 0 && <p>{t('Connection goals')}: {reasons.goals.join(', ')}</p>}
                {reasons.languages.length > 0 && <p>{t('Languages')}: {reasons.languages.join(', ')}</p>}
              </div>
            ) : <p>{t('No shared preferences yet. Add interests, goals and languages to your profile for better matches.')}</p>}
          </div>

          {/* Action Buttons: Pass and Connect */}
          <div className="grid grid-cols-2 gap-3 mt-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              disabled={submitting}
              onClick={() => handleAction('pass')}
              className="w-full py-3 rounded-xl border-2 border-slate-200 text-slate-600 font-semibold hover:bg-slate-50 hover:border-slate-300 transition duration-150 active:scale-95 cursor-pointer text-xs sm:text-sm disabled:opacity-50"
            >
              {t('Pass')}
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => handleAction('connect')}
              className="w-full py-3 rounded-xl bg-red-600 text-white font-semibold hover:bg-red-700 shadow-md shadow-red-200 transition duration-150 active:scale-95 cursor-pointer text-xs sm:text-sm flex items-center justify-center gap-1.5 disabled:opacity-50"
            >
              {submitting ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>🤝</span>
                  <span>{t('Connect')}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
