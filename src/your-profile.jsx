import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { supabase } from '../supabase-client';

// Initial Mock Data for Friends (2-3 realistic sample friends)
const INITIAL_FRIENDS = [
  {
    id: 'friend-chloe',
    full_name: 'Chloe Martin',
    avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
    faculty: 'School of International Education (SIE)',
    role: 'Exchange Student 🇫🇷',
    bio: 'Exchange student from Paris. Loving Vietnamese coffee and looking for tech & language buddies!',
    interests: ['Language Exchange', 'Cultural Exchange', 'Photography'],
    status: 'Active now',
    isOnline: true,
    matchedDate: 'Matched 3 days ago'
  },
  {
    id: 'friend-nam',
    full_name: 'Nguyễn Hoàng Nam',
    avatar_url: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=200&auto=format&fit=crop&q=80',
    faculty: 'School of Information and Communication Technology (SoICT)',
    role: 'HUST Student 🇻🇳',
    bio: 'Senior IT student. Passionate about AI/ML, competitive programming, and badminton.',
    interests: ['Web Development', 'AI / Machine Learning', 'Badminton'],
    status: 'Active 2h ago',
    isOnline: false,
    matchedDate: 'Matched 1 week ago'
  },
  {
    id: 'friend-phuong',
    full_name: 'Trần Thị Mai Phương',
    avatar_url: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200&auto=format&fit=crop&q=80',
    faculty: 'School of Electrical and Electronic Engineering (SEEE)',
    role: 'HUST Student 🇻🇳',
    bio: 'Embedded systems enthusiast & IELTS 7.5. Looking for study partners at Ta Quang Buu library.',
    interests: ['Embedded Systems', 'IoT', 'English Speaking'],
    status: 'Active yesterday',
    isOnline: false,
    matchedDate: 'Matched 2 weeks ago'
  }
];

// Initial Mock Data for Received Requests (1-2 sample incoming requests)
const INITIAL_RECEIVED_REQUESTS = [
  {
    id: 'rec-liam',
    full_name: 'Liam Smith',
    avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
    faculty: 'School of Economics and Management (SEM)',
    role: 'Exchange Student 🇦🇺',
    bio: 'Business analytics exchange student. Eager to explore Hanoi street food and practice Vietnamese!',
    interests: ['Language Exchange', 'Basketball', 'Street Food'],
    note: 'Hey! Loved your profile on Find Peers. Would love to grab coffee and study together!',
    time: '2 hours ago'
  },
  {
    id: 'rec-kiet',
    full_name: 'Lê Tuấn Kiệt',
    avatar_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop&q=80',
    faculty: 'School of Mechanical Engineering (SME)',
    role: 'HUST Student 🇻🇳',
    bio: 'Mechatronics senior. Enthusiastic about robotics, 3D printing, and marathon running.',
    interests: ['Robotics', 'CAD/CAM', 'Running'],
    note: 'Saw you are also interested in tech projects. Let us team up for the upcoming hackathon!',
    time: 'Yesterday'
  }
];

// Initial Mock Data for Sent Requests (1-2 sample pending outgoing requests)
const INITIAL_SENT_REQUESTS = [
  {
    id: 'sent-sarah',
    full_name: 'Sarah Jenkins',
    avatar_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80',
    faculty: 'School of Foreign Languages (SOFL)',
    role: 'Exchange Student 🇬🇧',
    bio: 'Linguistics major interested in Vietnamese culture, acoustic guitar, and street food tours.',
    interests: ['Cultural Exchange', 'Guitar & Music', 'Coffee Tour'],
    sentTime: 'Sent 2 days ago',
    status: 'Pending...'
  },
  {
    id: 'sent-duc',
    full_name: 'Đỗ Minh Đức',
    avatar_url: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=200&auto=format&fit=crop&q=80',
    faculty: 'School of Information and Communication Technology (SoICT)',
    role: 'HUST Student 🇻🇳',
    bio: 'Data science learner. Interested in algorithm challenges and library study marathons.',
    interests: ['AI / Machine Learning', 'Competitive Programming'],
    sentTime: 'Sent yesterday',
    status: 'Pending...'
  }
];

// Parser helpers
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

export default function YourProfile({ user, onEditProfile, onNavigateToFindPeers }) {
  // Profile state
  const [profileLoading, setProfileLoading] = useState(true);
  const [profile, setProfile] = useState({
    full_name: '',
    avatar_url: '',
    faculty: '',
    bio: '',
    role: 'HUST Student',
    availability: [],
    interests: []
  });

  // Connections Hub state
  const [activeTab, setActiveTab] = useState('friends'); // 'friends' | 'received' | 'sent'
  const [friends, setFriends] = useState(INITIAL_FRIENDS);
  const [receivedRequests, setReceivedRequests] = useState(INITIAL_RECEIVED_REQUESTS);
  const [sentRequests, setSentRequests] = useState(INITIAL_SENT_REQUESTS);

  // Chat Modal state
  const [activeChatFriend, setActiveChatFriend] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');

  // 1. Fetch user profile from Supabase
  useEffect(() => {
    let isMounted = true;

    async function fetchUserProfile() {
      if (!user) return;
      setProfileLoading(true);

      try {
        const { data, error } = await supabase
          .from('users')
          .select('*')
          .eq('id', user.id)
          .maybeSingle();

        if (error) {
          console.error('Error fetching profile:', error.message);
        }

        const fallbackName = user.user_metadata?.full_name || user.email?.split('@')[0] || 'HUST Student';
        const defaultAvatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(fallbackName)}`;

        const loadedName = data?.full_name || fallbackName;
        const loadedAvatar = data?.avatar_url || defaultAvatar;
        const loadedFaculty = data?.faculty || 'School of Information and Communication Technology (SoICT)';
        const loadedBio = data?.bio || 'HUST student passionate about cross-cultural exchange and collaborative learning. Always open for study sessions and coffee!';
        const loadedAvailability = parseAvailability(data?.availability);
        const loadedInterests = parseTags(data?.interests);

        if (isMounted) {
          setProfile({
            full_name: loadedName,
            avatar_url: loadedAvatar,
            faculty: loadedFaculty,
            bio: loadedBio,
            role: data?.role ? (data.role.charAt(0).toUpperCase() + data.role.slice(1)) : 'HUST Student',
            availability: loadedAvailability.length > 0 ? loadedAvailability : ['Weekday Evenings', 'Weekends', 'Flexible'],
            interests: loadedInterests.length > 0 ? loadedInterests : ['Web Development', 'AI / Machine Learning', 'Badminton', 'Language Exchange']
          });
        }
      } catch (err) {
        console.error('Exception fetching profile in YourProfile:', err);
      } finally {
        if (isMounted) setProfileLoading(false);
      }
    }

    fetchUserProfile();

    return () => {
      isMounted = false;
    };
  }, [user]);

  // 2. Action: Accept Received Friend Request
  const handleAcceptRequest = (request) => {
    // Remove from received requests
    setReceivedRequests((prev) => prev.filter((r) => r.id !== request.id));

    // Add to friends list
    const newFriend = {
      id: `friend-${request.id}`,
      full_name: request.full_name,
      avatar_url: request.avatar_url,
      faculty: request.faculty,
      role: request.role || 'HUST Peer',
      bio: request.bio || '',
      interests: request.interests || [],
      status: 'Active now',
      isOnline: true,
      matchedDate: 'Just now'
    };

    setFriends((prev) => [newFriend, ...prev]);

    // Toast notification
    toast.success(`You and ${request.full_name} are now connected!`, {
      icon: '🎉',
      duration: 3500
    });
  };

  // 3. Action: Decline Received Friend Request
  const handleDeclineRequest = (request) => {
    setReceivedRequests((prev) => prev.filter((r) => r.id !== request.id));

    toast(`Declined request from ${request.full_name}.`, {
      icon: '👋',
      duration: 2500
    });
  };

  // 4. Action: Withdraw Sent Request
  const handleCancelSentRequest = (request) => {
    setSentRequests((prev) => prev.filter((r) => r.id !== request.id));

    toast(`Withdrew request to ${request.full_name}.`, {
      icon: '↩️',
      duration: 2500
    });
  };

  // 5. Action: Open Chat with Friend
  const handleOpenChat = (friend) => {
    setActiveChatFriend(friend);
    setChatMessages([
      {
        id: 'msg-1',
        sender: 'them',
        text: `Hi ${profile.full_name ? profile.full_name.split(' ')[0] : 'there'}! Excited to connect with you on HUSTMATE!`,
        time: '10:15 AM'
      },
      {
        id: 'msg-2',
        sender: 'me',
        text: `Hey ${friend.full_name.split(' ')[0]}! Great to match with you. How are your classes going?`,
        time: '10:16 AM'
      }
    ]);
    toast.success(`Chat opened with ${friend.full_name}!`, { icon: '💬' });
  };

  // Send message in chat modal
  const handleSendMessage = (e) => {
    e?.preventDefault();
    if (!chatInput.trim() || !activeChatFriend) return;

    const userText = chatInput.trim();
    const newMsg = {
      id: `msg-${Date.now()}`,
      sender: 'me',
      text: userText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages((prev) => [...prev, newMsg]);
    setChatInput('');

    // Simulate friendly friend reply after 1.2s
    setTimeout(() => {
      setChatMessages((prev) => [
        ...prev,
        {
          id: `msg-reply-${Date.now()}`,
          sender: 'them',
          text: `Sounds awesome! Let's definitely catch up at the campus library or a nearby coffee shop soon. ☕`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }, 1200);
  };

  return (
    <div className="w-full space-y-6 font-sans">
      {/* Top Banner & Page Header */}
      <div className="bg-gradient-to-r from-red-700 via-red-600 to-rose-600 rounded-3xl p-6 md:p-8 text-white shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-sm text-xs font-semibold mb-2 text-red-50">
            <span>👤</span>
            <span>Account & Peer Network</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Your Profile & Connections</h1>
          <p className="text-xs md:text-sm text-red-100 mt-1 max-w-xl">
            View your campus profile and manage your matched peers, incoming invitations, and sent requests in one place.
          </p>
        </div>

        <button
          type="button"
          onClick={onEditProfile}
          className="self-start md:self-auto inline-flex items-center gap-2 px-5 py-2.5 bg-white text-red-700 hover:bg-red-50 text-xs md:text-sm font-bold rounded-xl shadow-md transition transform active:scale-95 cursor-pointer"
        >
          <span>✏️</span>
          <span>Edit Profile</span>
        </button>
      </div>

      {/* Main 2-Column Responsive Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ========================================================================= */}
        {/* SECTION A: MY PROFILE CARD (VIEW-ONLY) - 5 COLUMNS ON DESKTOP              */}
        {/* ========================================================================= */}
        <section className="lg:col-span-5 flex flex-col gap-5">
          <div className="bg-white rounded-3xl p-6 md:p-7 shadow-sm border border-gray-200/80 relative overflow-hidden">
            {/* Top decorative accent */}
            <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-red-600 to-rose-500" />

            {/* Header info: Avatar & Basic Details */}
            <div className="flex flex-col items-center text-center pb-6 border-b border-gray-100">
              <div className="relative mb-3">
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden border-4 border-white shadow-md bg-gray-50 flex items-center justify-center ring-2 ring-red-100">
                  <img
                    src={profile.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=HUST`}
                    alt={profile.full_name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.src = `https://api.dicebear.com/7.x/avataaars/svg?seed=HUST`;
                    }}
                  />
                </div>
                <span className="absolute bottom-1 right-1 w-5 h-5 bg-emerald-500 border-2 border-white rounded-full shadow-sm" title="Active" />
              </div>

              {profileLoading ? (
                <div className="space-y-2 w-full max-w-[200px] flex flex-col items-center">
                  <div className="h-5 bg-gray-200 rounded w-32 animate-pulse" />
                  <div className="h-3 bg-gray-100 rounded w-48 animate-pulse" />
                </div>
              ) : (
                <>
                  <h2 className="text-xl sm:text-2xl font-bold text-gray-900 leading-tight">
                    {profile.full_name || 'HUST Student'}
                  </h2>

                  <div className="flex items-center justify-center gap-1.5 text-xs text-gray-600 mt-1 max-w-sm">
                    <span>🎓</span>
                    <span className="font-medium text-gray-700">{profile.faculty}</span>
                  </div>

                  <div className="mt-2.5">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-200 shadow-xs">
                      <span>🏛️</span>
                      <span>{profile.role || 'HUST Student'}</span>
                    </span>
                  </div>
                </>
              )}
            </div>

            {/* Quick Stats Counter Bar */}
            <div className="grid grid-cols-2 gap-3 py-4 border-b border-gray-100 my-2">
              <div className="bg-gray-50 rounded-2xl p-3 text-center border border-gray-100/80">
                <div className="text-2xl font-black text-red-600">{friends.length}</div>
                <div className="text-[11px] font-semibold text-gray-600 uppercase tracking-wider mt-0.5">
                  Friends
                </div>
              </div>

              <div className="bg-gray-50 rounded-2xl p-3 text-center border border-gray-100/80">
                <div className="text-2xl font-black text-amber-600">{receivedRequests.length}</div>
                <div className="text-[11px] font-semibold text-gray-600 uppercase tracking-wider mt-0.5">
                  Pending Requests
                </div>
              </div>
            </div>

            {/* Bio Section */}
            <div className="py-4 border-b border-gray-100 space-y-1.5">
              <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
                <span>📝</span>
                <span>About Me</span>
              </h3>
              <p className="text-xs sm:text-sm text-gray-700 leading-relaxed bg-stone-50/80 p-3.5 rounded-2xl border border-stone-200/60 italic">
                &ldquo;{profile.bio}&rdquo;
              </p>
            </div>

            {/* Availability Section */}
            <div className="py-4 border-b border-gray-100 space-y-2">
              <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
                <span>🕒</span>
                <span>Availability</span>
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {profile.availability && profile.availability.length > 0 ? (
                  profile.availability.map((slot, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1 px-3 py-1 bg-red-50 text-red-700 border border-red-200 text-xs font-medium rounded-full"
                    >
                      <span>⏱️</span>
                      <span>{slot}</span>
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-gray-400 italic">No availability specified yet.</span>
                )}
              </div>
            </div>

            {/* Interests Section */}
            <div className="py-4 space-y-2">
              <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
                <span>💡</span>
                <span>Interests & Skills</span>
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {profile.interests && profile.interests.length > 0 ? (
                  profile.interests.map((interest, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1 px-3 py-1 bg-gray-100 text-gray-800 border border-gray-200 text-xs font-medium rounded-full"
                    >
                      <span>✨</span>
                      <span>{interest}</span>
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-gray-400 italic">No interests added yet.</span>
                )}
              </div>
            </div>

            {/* Primary Action Button: Edit Profile */}
            <div className="pt-3">
              <button
                type="button"
                onClick={onEditProfile}
                className="w-full py-3 px-4 bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-bold rounded-2xl shadow-md shadow-red-200 transition duration-200 flex items-center justify-center gap-2 cursor-pointer active:scale-98"
              >
                <span>✏️</span>
                <span>Edit Profile</span>
              </button>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SECTION B: CONNECTIONS HUB - 7 COLUMNS ON DESKTOP                         */}
        {/* ========================================================================= */}
        <section className="lg:col-span-7 flex flex-col gap-5">
          <div className="bg-white rounded-3xl p-6 md:p-7 shadow-sm border border-gray-200/80">
            {/* Hub Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-gray-100">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-bold text-gray-900">Connections Hub</h2>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-100 text-red-700">
                    {friends.length + receivedRequests.length} Total
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-0.5">
                  Manage your matches, review invitations, and stay connected with peer study buddies.
                </p>
              </div>

              {onNavigateToFindPeers && (
                <button
                  type="button"
                  onClick={onNavigateToFindPeers}
                  className="text-xs font-semibold text-red-600 hover:text-red-700 flex items-center gap-1 self-start sm:self-auto cursor-pointer"
                >
                  <span>Explore Find Peers</span>
                  <span>→</span>
                </button>
              )}
            </div>

            {/* Sub-Tabs: 3 Distinct Tabs */}
            <div className="flex items-center bg-gray-100 p-1.5 rounded-2xl my-5 overflow-x-auto">
              {/* Tab 1: My Friends */}
              <button
                type="button"
                onClick={() => setActiveTab('friends')}
                className={`flex-1 min-w-[110px] flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold transition cursor-pointer ${
                  activeTab === 'friends'
                    ? 'bg-white text-red-700 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <span>👥 My Friends</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full font-extrabold ${
                    activeTab === 'friends' ? 'bg-red-100 text-red-700' : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {friends.length}
                </span>
              </button>

              {/* Tab 2: Received Requests */}
              <button
                type="button"
                onClick={() => setActiveTab('received')}
                className={`flex-1 min-w-[130px] flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold transition cursor-pointer relative ${
                  activeTab === 'received'
                    ? 'bg-white text-red-700 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <span>📥 Received</span>
                {receivedRequests.length > 0 && (
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-full font-extrabold ${
                      activeTab === 'received' ? 'bg-amber-100 text-amber-700' : 'bg-amber-200 text-amber-900'
                    }`}
                  >
                    {receivedRequests.length}
                  </span>
                )}
              </button>

              {/* Tab 3: Sent Requests */}
              <button
                type="button"
                onClick={() => setActiveTab('sent')}
                className={`flex-1 min-w-[110px] flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold transition cursor-pointer ${
                  activeTab === 'sent'
                    ? 'bg-white text-red-700 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <span>📤 Sent</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full font-extrabold ${
                    activeTab === 'sent' ? 'bg-red-100 text-red-700' : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {sentRequests.length}
                </span>
              </button>
            </div>

            {/* Tab Contents */}
            <div className="space-y-4 min-h-[380px]">
              {/* TAB 1: MY FRIENDS */}
              {activeTab === 'friends' && (
                <div className="space-y-3.5">
                  {friends.length === 0 ? (
                    <div className="text-center py-12 px-4 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                      <div className="w-14 h-14 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-3 text-2xl font-bold">
                        👥
                      </div>
                      <h3 className="text-sm font-bold text-gray-800">No friends added yet</h3>
                      <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
                        Head over to Find Peers to swipe and connect with local and international students!
                      </p>
                      {onNavigateToFindPeers && (
                        <button
                          type="button"
                          onClick={onNavigateToFindPeers}
                          className="mt-4 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-xl transition cursor-pointer"
                        >
                          Find Peers Now
                        </button>
                      )}
                    </div>
                  ) : (
                    friends.map((friend) => (
                      <div
                        key={friend.id}
                        className="bg-white hover:bg-gray-50/80 p-4 rounded-2xl border border-gray-200/90 shadow-2xs transition flex flex-col sm:flex-row sm:items-center justify-between gap-3.5"
                      >
                        <div className="flex items-center gap-3.5">
                          <div className="relative shrink-0">
                            <img
                              src={friend.avatar_url}
                              alt={friend.full_name}
                              className="w-13 h-13 rounded-full object-cover border border-gray-200 bg-white shadow-xs"
                            />
                            {friend.isOnline && (
                              <span
                                className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-emerald-500 border-2 border-white rounded-full"
                                title="Active Now"
                              />
                            )}
                          </div>

                          <div className="space-y-0.5">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h4 className="text-sm font-bold text-gray-900">{friend.full_name}</h4>
                              <span className="text-[10px] px-2 py-0.5 bg-gray-100 text-gray-700 rounded-md font-medium">
                                {friend.role}
                              </span>
                            </div>

                            <p className="text-xs text-gray-600 line-clamp-1">{friend.faculty}</p>

                            <div className="flex items-center gap-1.5 pt-1 flex-wrap">
                              {friend.interests?.slice(0, 3).map((item, i) => (
                                <span
                                  key={i}
                                  className="text-[10px] bg-red-50 text-red-700 border border-red-100 px-2 py-0.5 rounded-full font-medium"
                                >
                                  {item}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Action: Chat Button */}
                        <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 border-t sm:border-t-0 pt-2 sm:pt-0 border-gray-100 shrink-0">
                          <span className="text-[10px] text-gray-400">{friend.status}</span>
                          <button
                            type="button"
                            onClick={() => handleOpenChat(friend)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl shadow-xs transition active:scale-95 cursor-pointer"
                          >
                            <span>💬</span>
                            <span>Chat</span>
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* TAB 2: RECEIVED REQUESTS */}
              {activeTab === 'received' && (
                <div className="space-y-3.5">
                  {receivedRequests.length === 0 ? (
                    <div className="text-center py-12 px-4 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                      <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-3 text-2xl font-bold">
                        ✓
                      </div>
                      <h3 className="text-sm font-bold text-gray-800">All caught up!</h3>
                      <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
                        You have responded to all incoming friend requests. New requests will appear right here.
                      </p>
                    </div>
                  ) : (
                    receivedRequests.map((request) => (
                      <div
                        key={request.id}
                        className="bg-white p-4.5 rounded-2xl border border-amber-200/80 bg-gradient-to-br from-amber-50/20 via-white to-white shadow-xs transition space-y-3"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <img
                              src={request.avatar_url}
                              alt={request.full_name}
                              className="w-13 h-13 rounded-full object-cover border border-gray-200 bg-white shadow-xs shrink-0"
                            />
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <h4 className="text-sm font-bold text-gray-900">{request.full_name}</h4>
                                <span className="text-[10px] px-2 py-0.5 bg-amber-100 text-amber-800 rounded-md font-medium">
                                  {request.role}
                                </span>
                              </div>
                              <p className="text-xs text-gray-600">{request.faculty}</p>
                              <span className="text-[10px] text-gray-400">Received {request.time}</span>
                            </div>
                          </div>
                        </div>

                        {request.note && (
                          <div className="bg-amber-50/70 border border-amber-100 rounded-xl p-2.5 text-xs text-amber-900 italic">
                            &ldquo;{request.note}&rdquo;
                          </div>
                        )}

                        {/* Interests Badges */}
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {request.interests?.map((item, i) => (
                            <span
                              key={i}
                              className="text-[10px] bg-gray-100 text-gray-700 px-2 py-0.5 rounded-full font-medium"
                            >
                              {item}
                            </span>
                          ))}
                        </div>

                        {/* Accept and Decline Action Buttons */}
                        <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-gray-100">
                          <button
                            type="button"
                            onClick={() => handleDeclineRequest(request)}
                            className="px-4 py-2 border border-gray-300 hover:bg-gray-100 text-gray-700 text-xs font-semibold rounded-xl transition cursor-pointer active:scale-95"
                          >
                            Decline
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAcceptRequest(request)}
                            className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs transition cursor-pointer active:scale-95 flex items-center gap-1.5"
                          >
                            <span>✓</span>
                            <span>Accept</span>
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* TAB 3: SENT REQUESTS */}
              {activeTab === 'sent' && (
                <div className="space-y-3.5">
                  {sentRequests.length === 0 ? (
                    <div className="text-center py-12 px-4 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                      <div className="w-14 h-14 bg-gray-100 text-gray-500 rounded-full flex items-center justify-center mx-auto mb-3 text-2xl font-bold">
                        📤
                      </div>
                      <h3 className="text-sm font-bold text-gray-800">No sent requests pending</h3>
                      <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
                        When you send friend requests in Find Peers, their pending response status will show here.
                      </p>
                      {onNavigateToFindPeers && (
                        <button
                          type="button"
                          onClick={onNavigateToFindPeers}
                          className="mt-4 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-xl transition cursor-pointer"
                        >
                          Find Peers
                        </button>
                      )}
                    </div>
                  ) : (
                    sentRequests.map((req) => (
                      <div
                        key={req.id}
                        className="bg-white p-4 rounded-2xl border border-gray-200/90 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3.5"
                      >
                        <div className="flex items-center gap-3.5">
                          <img
                            src={req.avatar_url}
                            alt={req.full_name}
                            className="w-13 h-13 rounded-full object-cover border border-gray-200 bg-white shadow-xs shrink-0"
                          />
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h4 className="text-sm font-bold text-gray-900">{req.full_name}</h4>
                              <span className="text-[10px] px-2 py-0.5 bg-gray-100 text-gray-700 rounded-md font-medium">
                                {req.role}
                              </span>
                            </div>
                            <p className="text-xs text-gray-600">{req.faculty}</p>
                            <span className="text-[10px] text-gray-400">{req.sentTime}</span>
                          </div>
                        </div>

                        {/* Pending Status Tag and Cancel Button */}
                        <div className="flex items-center justify-between sm:justify-end gap-3 border-t sm:border-t-0 pt-2 sm:pt-0 border-gray-100">
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 text-amber-700 border border-amber-200 rounded-full text-xs font-semibold">
                            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                            <span>Pending...</span>
                          </span>

                          <button
                            type="button"
                            onClick={() => handleCancelSentRequest(req)}
                            className="text-xs text-gray-500 hover:text-red-600 font-semibold px-2.5 py-1 rounded-lg hover:bg-red-50 transition cursor-pointer"
                            title="Withdraw request"
                          >
                            Withdraw
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        </section>
      </div>

      {/* ========================================================================= */}
      {/* INTERACTIVE CHAT MODAL (WHEN CLICKING "💬 Chat" ON A FRIEND)               */}
      {/* ========================================================================= */}
      {activeChatFriend && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 w-full max-w-lg overflow-hidden flex flex-col h-[580px] animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-red-700 to-rose-600 px-5 py-3.5 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <img
                    src={activeChatFriend.avatar_url}
                    alt={activeChatFriend.full_name}
                    className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-sm"
                  />
                  <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-400 border-2 border-white rounded-full" />
                </div>
                <div>
                  <h3 className="text-sm font-bold leading-tight">{activeChatFriend.full_name}</h3>
                  <p className="text-[11px] text-red-100">{activeChatFriend.faculty}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setActiveChatFriend(null)}
                className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center text-sm font-bold transition cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Match Context Sub-banner */}
            <div className="bg-red-50 px-4 py-2 border-b border-red-100 flex items-center justify-between text-xs">
              <div className="flex items-center gap-1.5 text-red-800 font-medium">
                <span>🤝</span>
                <span>Connected on HUSTMATE</span>
              </div>
              <span className="text-[10px] text-red-600 font-semibold">{activeChatFriend.role}</span>
            </div>

            {/* Message Stream */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50/50">
              <div className="text-center my-1">
                <span className="text-[10px] bg-gray-200/80 text-gray-600 px-3 py-1 rounded-full font-medium">
                  Direct Conversation
                </span>
              </div>

              {chatMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.sender === 'me' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[78%] px-4 py-2.5 rounded-2xl text-xs sm:text-sm leading-relaxed shadow-xs ${
                      msg.sender === 'me'
                        ? 'bg-red-600 text-white rounded-br-xs'
                        : 'bg-white text-gray-800 border border-gray-200 rounded-bl-xs'
                    }`}
                  >
                    {msg.text}
                  </div>
                  <span className="text-[10px] text-gray-400 mt-1 px-1">{msg.time}</span>
                </div>
              ))}
            </div>

            {/* Quick Icebreakers */}
            <div className="px-4 py-2 bg-white border-t border-gray-100 flex items-center gap-1.5 overflow-x-auto text-[11px]">
              <span className="text-gray-400 font-medium whitespace-nowrap">Suggested:</span>
              <button
                type="button"
                onClick={() => setChatInput('Free for coffee at Ta Quang Buu library? ☕')}
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-2.5 py-1 rounded-full whitespace-nowrap transition cursor-pointer"
              >
                ☕ Coffee at library?
              </button>
              <button
                type="button"
                onClick={() => setChatInput('Are you working on any course projects this term? 💻')}
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-2.5 py-1 rounded-full whitespace-nowrap transition cursor-pointer"
              >
                💻 Course projects?
              </button>
            </div>

            {/* Input Bar */}
            <form onSubmit={handleSendMessage} className="p-3 bg-white border-t border-gray-100 flex items-center gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Type a message..."
                className="flex-1 px-4 py-2.5 bg-gray-100 border border-transparent focus:border-red-500 focus:bg-white rounded-full text-xs sm:text-sm text-gray-800 placeholder-gray-400 outline-none transition"
              />
              <button
                type="submit"
                disabled={!chatInput.trim()}
                className="w-10 h-10 rounded-full bg-red-600 hover:bg-red-700 disabled:opacity-40 text-white flex items-center justify-center shadow-md transition cursor-pointer shrink-0"
              >
                ➤
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
