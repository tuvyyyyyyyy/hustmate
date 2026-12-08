import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { supabase } from '../supabase-client';
import { useLanguage } from './use-language';

const HUST_FACULTIES = [
  'School of Information and Communication Technology (SoICT)',
  'School of Electrical and Electronic Engineering (SEEE)',
  'School of Mechanical Engineering (SME)',
  'School of Chemical and Life Sciences (SCLS)',
  'School of Materials Science and Engineering (SMSE)',
  'School of Economics and Management (SEM)',
  'School of Foreign Languages (SOFL)',
  'School of Applied Mathematics and Informatics (SAMI)',
  'School of Engineering Physics (SEP)',
  'School of International Education (SIE)'
];

const SUGGESTED_AVAILABILITY = [
  'Weekday Mornings',
  'Weekday Afternoons',
  'Weekday Evenings',
  'Weekends',
  'Flexible'
];

const SUGGESTED_INTERESTS = [
  'Web Development',
  'AI / Machine Learning',
  'Mobile App Development',
  'Badminton',
  'Basketball',
  'Guitar & Music',
  'Photography',
  'Cultural Exchange',
  'Library Study Sessions',
  'Running',
  'Board Games'
];

// Parse helper for tags (array or string or json)
const parseTags = (val) => {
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

// Parse helper for availability (array, object or string)
const parseAvailability = (val) => {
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

export default function EditProfile({ user: propUser, onCancel, onSaved }) {
  const { t } = useLanguage();
  const [currentUser, setCurrentUser] = useState(propUser || null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Form states
  const [fullName, setFullName] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [bio, setBio] = useState('');
  const [faculty, setFaculty] = useState('');
  const [availability, setAvailability] = useState([]);
  const [interests, setInterests] = useState([]);
  const [connectionGoals, setConnectionGoals] = useState('');
  const [languages, setLanguages] = useState('');

  // Tag inputs
  const [availabilityInput, setAvailabilityInput] = useState('');
  const [interestInput, setInterestInput] = useState('');

  // Snapshot for Cancel / Reset
  const [initialData, setInitialData] = useState(null);

  // 1. Fetch current logged-in user and load data from 'users' table
  useEffect(() => {
    let isMounted = true;

    async function loadUserData() {
      setLoading(true);
      try {
        let userObj = currentUser;
        if (!userObj) {
          const { data: { user: authUser }, error: authError } = await supabase.auth.getUser();
          if (authError || !authUser) {
            toast.error('Please sign in to edit your profile!');
            if (isMounted) setLoading(false);
            return;
          }
          userObj = authUser;
          if (isMounted) setCurrentUser(authUser);
        }

        // Load existing record from 'users' table
        const { data, error } = await supabase
          .from('users')
          .select('*')
          .eq('id', userObj.id)
          .maybeSingle();

        if (error) {
          console.error('Error loading user profile:', error.message);
          toast.error('Could not load profile data!');
        }

        const fallbackName = userObj.user_metadata?.full_name || '';
        const defaultAvatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(fallbackName || userObj.email || 'HUST')}`;

        const loadedName = data?.full_name ?? fallbackName;
        const loadedAvatar = data?.avatar_url || defaultAvatar;
        const loadedBio = data?.bio || '';
        const loadedFaculty = data?.faculty || '';
        const loadedAvailability = parseAvailability(data?.availability);
        const loadedInterests = parseTags(data?.interests);
        const loadedGoals = parseTags(data?.connection_goals).join(', ');
        const loadedLanguages = parseTags(data?.languages).join(', ');

        if (isMounted) {
          setFullName(loadedName);
          setAvatarUrl(loadedAvatar);
          setBio(loadedBio);
          setFaculty(loadedFaculty);
          setAvailability(loadedAvailability);
          setInterests(loadedInterests);
          setConnectionGoals(loadedGoals);
          setLanguages(loadedLanguages);

          setInitialData({
            full_name: loadedName,
            avatar_url: loadedAvatar,
            bio: loadedBio,
            faculty: loadedFaculty,
            availability: loadedAvailability,
            interests: loadedInterests,
            connection_goals: loadedGoals,
            languages: loadedLanguages
          });
        }
      } catch (err) {
        console.error('Exception loading profile:', err);
        toast.error('Network error loading profile!');
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadUserData();

    return () => {
      isMounted = false;
    };
  }, [currentUser]);

  // Handler: Add or toggle Availability tag
  const handleAddAvailability = (slot) => {
    const trimmed = (slot || availabilityInput).trim();
    if (!trimmed) return;
    if (!availability.includes(trimmed)) {
      setAvailability((prev) => [...prev, trimmed]);
    }
    setAvailabilityInput('');
  };

  const handleToggleAvailability = (slot) => {
    if (availability.includes(slot)) {
      setAvailability((prev) => prev.filter((item) => item !== slot));
    } else {
      setAvailability((prev) => [...prev, slot]);
    }
  };

  const handleRemoveAvailability = (slotToRemove) => {
    setAvailability((prev) => prev.filter((item) => item !== slotToRemove));
  };

  // Handler: Add or toggle Interest tag
  const handleAddInterest = (item) => {
    const trimmed = (item || interestInput).trim();
    if (!trimmed) return;
    if (!interests.includes(trimmed)) {
      setInterests((prev) => [...prev, trimmed]);
    }
    setInterestInput('');
  };

  const handleToggleInterest = (item) => {
    if (interests.includes(item)) {
      setInterests((prev) => prev.filter((i) => i !== item));
    } else {
      setInterests((prev) => [...prev, item]);
    }
  };

  const handleRemoveInterest = (itemToRemove) => {
    setInterests((prev) => prev.filter((i) => i !== itemToRemove));
  };

  // Handler: Generate random Dicebear avatar
  const handleRandomizeAvatar = () => {
    const randomSeed = Math.random().toString(36).substring(2, 9);
    const newAvatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${randomSeed}`;
    setAvatarUrl(newAvatar);
    toast.success('New random avatar generated!', { icon: '🎨' });
  };

  // 2. Handler: Save changes to Supabase 'users' table
  const handleSaveChanges = async (e) => {
    e.preventDefault();

    if (!fullName.trim()) {
      toast.error('Please enter your full name!');
      return;
    }

    if (!currentUser) {
      toast.error('Session expired. Please sign in again!');
      return;
    }

    setSaving(true);

    const updatePayload = {
      id: currentUser.id,
      email: currentUser.email,
      full_name: fullName.trim(),
      avatar_url: avatarUrl.trim(),
      bio: bio.trim(),
      faculty: faculty.trim(),
      availability: availability,
      interests: interests,
      connection_goals: connectionGoals.split(',').map((item) => item.trim()).filter(Boolean),
      languages: languages.split(',').map((item) => item.trim()).filter(Boolean),
      updated_at: new Date().toISOString()
    };

    try {
      // Upsert into Supabase 'users' table
      let { error } = await supabase
        .from('users')
        .upsert(updatePayload, { onConflict: 'id' });

      // If availability or interests column is varchar/text instead of array
      if (error && (error.message.includes('array') || error.code === '42804')) {
        console.warn('Retrying with comma-separated strings for schema compatibility...');
        const fallbackPayload = {
          ...updatePayload,
          availability: availability.join(', '),
          interests: interests.join(', ')
        };
        const fallbackRes = await supabase
          .from('users')
          .upsert(fallbackPayload, { onConflict: 'id' });
        error = fallbackRes.error;
      }

      if (error) {
        console.error('Error saving user profile:', error.message);
        toast.error(`Failed to update profile: ${error.message}`);
      } else {
        // Sync full_name into Supabase Auth user_metadata
        try {
          await supabase.auth.updateUser({
            data: { full_name: fullName.trim(), avatar_url: avatarUrl.trim() }
          });
        } catch {
          // Non-blocking
        }

        toast.success('Profile updated successfully!');

        // Update local initial snapshot
        setInitialData({
          full_name: fullName.trim(),
          avatar_url: avatarUrl.trim(),
          bio: bio.trim(),
          faculty: faculty.trim(),
          availability: [...availability],
          interests: [...interests],
          connection_goals: connectionGoals,
          languages
        });

        if (onSaved) {
          onSaved(updatePayload);
        }
      }
    } catch (err) {
      console.error('Exception during save:', err);
      toast.error('An unexpected error occurred while saving profile!');
    } finally {
      setSaving(false);
    }
  };

  // 3. Handler: Cancel changes
  const handleCancel = () => {
    if (initialData) {
      setFullName(initialData.full_name);
      setAvatarUrl(initialData.avatar_url);
      setBio(initialData.bio);
      setFaculty(initialData.faculty);
      setAvailability(initialData.availability);
      setInterests(initialData.interests);
      setConnectionGoals(initialData.connection_goals);
      setLanguages(initialData.languages);
    }
    toast('Changes reverted', { icon: '↩️' });
    if (onCancel) {
      onCancel();
    }
  };

  if (loading) {
    return (
      <div className="min-h-[500px] flex flex-col items-center justify-center space-y-3 p-8">
        <div className="w-10 h-10 border-4 border-red-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-gray-500 font-medium text-sm">Loading profile information...</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-3xl mx-auto bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden font-sans">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-red-700 via-red-600 to-rose-600 px-6 py-6 text-white relative">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                className="w-9 h-9 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center text-white transition cursor-pointer"
                title="Back to Profile"
              >
                ←
              </button>
            )}
            <div>
              <h2 className="text-2xl font-bold tracking-tight">{t('Edit Profile')}</h2>
              <p className="text-xs text-red-100 mt-0.5">
                Update your information to connect with HUST peers
              </p>
            </div>
          </div>
          <span className="text-xs bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full font-medium">
            HUST Student
          </span>
        </div>
      </div>

      <form onSubmit={handleSaveChanges} className="p-6 md:p-8 space-y-6">
        {/* Section 1: Avatar URL */}
        <div className="bg-gray-50 p-5 rounded-2xl border border-gray-100 flex flex-col sm:flex-row items-center gap-6">
          <div className="relative group">
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden border-4 border-white shadow-lg bg-white flex items-center justify-center">
              <img
                src={avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${fullName || 'HUST'}`}
                alt="Avatar Preview"
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${fullName || 'HUST'}`;
                }}
              />
            </div>
            <button
              type="button"
              onClick={handleRandomizeAvatar}
              className="absolute bottom-0 right-0 bg-red-600 hover:bg-red-700 text-white p-2 rounded-full shadow-md text-xs transition cursor-pointer"
              title="Change avatar randomly"
            >
              🎲
            </button>
          </div>

          <div className="flex-1 w-full space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide">
                Avatar URL
              </label>
              <button
                type="button"
                onClick={handleRandomizeAvatar}
                className="text-xs text-red-600 hover:text-red-700 font-semibold flex items-center gap-1 cursor-pointer"
              >
                <span>Generate Random</span>
                <span>🎲</span>
              </button>
            </div>
            <input
              type="url"
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              placeholder="https://example.com/avatar.jpg"
              className="w-full px-3.5 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-600 transition"
            />
            <p className="text-[11px] text-gray-400">
              Enter an image URL or click Generate Random to create a unique avatar.
            </p>
          </div>
        </div>

        {/* Section 2: Full Name & Faculty / School */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Full Name */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide">
              Full Name <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Alex Rivera or Minh Anh"
              className="w-full px-3.5 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-600 transition"
            />
          </div>

          {/* Faculty / School */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide">
              Faculty / School
            </label>
            <div className="relative">
              <input
                type="text"
                list="hust-faculties-list"
                value={faculty}
                onChange={(e) => setFaculty(e.target.value)}
                placeholder="Select or type your faculty/school..."
                className="w-full px-3.5 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-600 transition"
              />
              <datalist id="hust-faculties-list">
                {HUST_FACULTIES.map((fac, idx) => (
                  <option key={idx} value={fac} />
                ))}
              </datalist>
            </div>
          </div>
        </div>

        {/* Section 3: Bio */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide">
              {t('Bio')}
            </label>
            <span className={`text-[11px] font-medium ${bio.length > 300 ? 'text-red-500' : 'text-gray-400'}`}>
              {bio.length}/300 characters
            </span>
          </div>
          <textarea
            rows={4}
            maxLength={350}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Tell others about your study goals, hobbies, or what you're looking for in a study buddy..."
            className="w-full px-3.5 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-600 transition resize-none leading-relaxed"
          />
        </div>

        {/* Section 4: Availability */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide">
            {t('Availability')}
          </label>
          
          {/* Selected Availability Badges */}
          <div className="flex flex-wrap gap-2 min-h-[36px] p-2 bg-gray-50 border border-gray-200 rounded-xl items-center">
            {availability.length === 0 ? (
              <span className="text-xs text-gray-400 italic px-2">No availability specified yet</span>
            ) : (
              availability.map((slot, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 px-3 py-1 bg-white border border-red-200 text-red-700 text-xs font-semibold rounded-full shadow-sm"
                >
                  <span>{slot}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveAvailability(slot)}
                    className="w-4 h-4 rounded-full bg-red-100 hover:bg-red-200 text-red-700 flex items-center justify-center text-[10px] font-bold cursor-pointer transition"
                    title="Remove"
                  >
                    ✕
                  </button>
                </span>
              ))
            )}
          </div>

          {/* Custom Availability Input */}
          <div className="flex gap-2">
            <input
              type="text"
              value={availabilityInput}
              onChange={(e) => setAvailabilityInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddAvailability();
                }
              }}
              placeholder="Type availability and press Enter (e.g. Tue & Thu 6-8 PM, Weekday Evenings)..."
              className="flex-1 px-3.5 py-2 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:border-red-600 transition"
            />
            <button
              type="button"
              onClick={() => handleAddAvailability()}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold rounded-xl transition cursor-pointer"
            >
              + Add
            </button>
          </div>

          {/* Quick Availability Presets */}
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-[11px] text-gray-400 font-medium">Quick Select:</span>
            {SUGGESTED_AVAILABILITY.map((item, idx) => {
              const isSelected = availability.includes(item);
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleToggleAvailability(item)}
                  className={`text-[11px] px-2.5 py-0.5 rounded-full border transition cursor-pointer ${
                    isSelected
                      ? 'bg-red-50 text-red-700 border-red-300 font-medium'
                      : 'bg-white hover:bg-gray-50 text-gray-600 border-gray-200'
                  }`}
                >
                  {isSelected ? `✓ ${item}` : item}
                </button>
              );
            })}
          </div>
        </div>

        {/* Section 5: Interests & Skills */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide">
            {t('Interests & Skills')}
          </label>

          {/* Selected Interests Badges */}
          <div className="flex flex-wrap gap-2 min-h-[36px] p-2 bg-gray-50 border border-gray-200 rounded-xl items-center">
            {interests.length === 0 ? (
              <span className="text-xs text-gray-400 italic px-2">No interests selected yet</span>
            ) : (
              interests.map((item, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 px-3 py-1 bg-white border border-rose-200 text-stone-800 text-xs font-semibold rounded-full shadow-sm"
                >
                  <span>{item}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveInterest(item)}
                    className="w-4 h-4 rounded-full bg-gray-200 hover:bg-gray-300 text-gray-700 flex items-center justify-center text-[10px] font-bold cursor-pointer transition"
                    title="Remove"
                  >
                    ✕
                  </button>
                </span>
              ))
            )}
          </div>

          {/* Custom Interest Input */}
          <div className="flex gap-2">
            <input
              type="text"
              value={interestInput}
              onChange={(e) => setInterestInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddInterest();
                }
              }}
              placeholder="Type an interest and press Enter (e.g. Robotics, Coffee Tour)..."
              className="flex-1 px-3.5 py-2 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:border-red-600 transition"
            />
            <button
              type="button"
              onClick={() => handleAddInterest()}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold rounded-xl transition cursor-pointer"
            >
              + Add
            </button>
          </div>

          {/* Quick Interests Presets */}
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-[11px] text-gray-400 font-medium">Quick Select:</span>
            {SUGGESTED_INTERESTS.map((item, idx) => {
              const isSelected = interests.includes(item);
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleToggleInterest(item)}
                  className={`text-[11px] px-2.5 py-0.5 rounded-full border transition cursor-pointer ${
                    isSelected
                      ? 'bg-rose-50 text-red-700 border-red-300 font-medium'
                      : 'bg-white hover:bg-rose-50 text-gray-600 border-gray-200'
                  }`}
                >
                  {isSelected ? `✓ ${item}` : item}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <label className="text-xs font-bold text-gray-700 uppercase tracking-wide">
            {t('Connection goals')}
            <input value={connectionGoals} onChange={(e) => setConnectionGoals(e.target.value)} placeholder="Study buddy, Language exchange" className="block w-full mt-2 px-3.5 py-2.5 border rounded-xl text-sm font-normal normal-case" />
          </label>
          <label className="text-xs font-bold text-gray-700 uppercase tracking-wide">
            {t('Languages')}
            <input value={languages} onChange={(e) => setLanguages(e.target.value)} placeholder="Vietnamese, English" className="block w-full mt-2 px-3.5 py-2.5 border rounded-xl text-sm font-normal normal-case" />
          </label>
        </div>

        {/* Action Buttons: Cancel & Save Changes */}
        <div className="pt-4 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-end gap-3">
          <button
            type="button"
            onClick={handleCancel}
            disabled={saving}
            className="w-full sm:w-auto px-6 py-2.5 border border-gray-300 hover:bg-gray-50 text-gray-700 text-sm font-semibold rounded-xl transition active:scale-95 disabled:opacity-50 cursor-pointer"
          >
            {t('Cancel')}
          </button>

          <button
            type="submit"
            disabled={saving}
            className="w-full sm:w-auto px-7 py-2.5 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-xl shadow-md shadow-red-200 transition active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
          >
            {saving ? (
              <>
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                <span>Saving...</span>
              </>
            ) : (
              <>
                <span>💾</span>
                <span>{t('Save Changes')}</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
