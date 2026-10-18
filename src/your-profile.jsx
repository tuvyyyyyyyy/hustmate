import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { supabase } from '../supabase-client';
import {
  getProfileById,
  getProfilesByIds,
  parseTags,
  parseAvailability,
  formatRole,
  formatTimeAgo
} from './profile-service';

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
  const [friends, setFriends] = useState([]);
  const [receivedRequests, setReceivedRequests] = useState([]);
  const [sentRequests, setSentRequests] = useState([]);
  const [connectionsLoading, setConnectionsLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  // Chat Modal state
  const [activeChatFriend, setActiveChatFriend] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');

  // Fetch user profile and connections data from real Supabase tables
  useEffect(() => {
    let isMounted = true;

    async function loadProfileAndConnections() {
      if (!user) {
        if (isMounted) {
          setProfileLoading(false);
          setConnectionsLoading(false);
        }
        return;
      }

      // 1. Fetch user profile
      try {
        const { data, error } = await getProfileById(user.id);
        if (error) {
          console.warn('Notice fetching profile in YourProfile:', error.message);
        }

        const fallbackName =
          user.user_metadata?.full_name || user.email?.split('@')[0] || 'HUST Student';
        const defaultAvatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(
          fallbackName
        )}`;

        const loadedName = data?.full_name || fallbackName;
        const loadedAvatar = data?.avatar_url || defaultAvatar;
        const loadedFaculty =
          data?.faculty ||
          data?.major ||
          'School of Information and Communication Technology (SoICT)';
        const loadedBio =
          data?.bio ||
          'HUST student passionate about cross-cultural exchange and collaborative learning. Always open for study sessions and coffee!';
        const loadedAvailability = parseAvailability(data?.availability);
        const loadedInterests = parseTags(data?.interests);

        if (isMounted) {
          setProfile({
            full_name: loadedName,
            avatar_url: loadedAvatar,
            faculty: loadedFaculty,
            bio: loadedBio,
            role: formatRole(data?.role),
            availability:
              loadedAvailability.length > 0
                ? loadedAvailability
                : ['Weekday Evenings', 'Weekends', 'Flexible'],
            interests:
              loadedInterests.length > 0
                ? loadedInterests
                : ['Web Development', 'AI / Machine Learning', 'Badminton', 'Language Exchange']
          });
          setProfileLoading(false);
        }
      } catch (err) {
        console.error('Exception fetching profile in YourProfile:', err);
        if (isMounted) setProfileLoading(false);
      }

      // 2. Fetch connections (Received, Sent, Friends)
      try {
        // Query A: Received Requests (receiver_id = user.id, status = 'pending')
        const pReceived = supabase
          .from('friend_requests')
          .select('*')
          .eq('receiver_id', user.id)
          .eq('status', 'pending')
          .order('created_at', { ascending: false });

        // Query B: Sent Requests (sender_id = user.id, status = 'pending')
        const pSent = supabase
          .from('friend_requests')
          .select('*')
          .eq('sender_id', user.id)
          .eq('status', 'pending')
          .order('created_at', { ascending: false });

        // Query C: Friends (status = 'accepted' and (sender_id = user.id or receiver_id = user.id))
        const pFriends = supabase
          .from('friend_requests')
          .select('*')
          .eq('status', 'accepted')
          .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
          .order('created_at', { ascending: false });

        const [resRec, resSent, resFriends] = await Promise.all([pReceived, pSent, pFriends]);

        if (resRec.error) console.error('Error fetching received requests:', resRec.error.message);
        if (resSent.error) console.error('Error fetching sent requests:', resSent.error.message);
        if (resFriends.error) console.error('Error fetching friends:', resFriends.error.message);

        const recRows = resRec.data || [];
        const sentRows = resSent.data || [];
        const friendRows = resFriends.data || [];

        // Collect all related user IDs to fetch their profiles
        const userIdsToFetch = new Set();
        recRows.forEach((r) => r.sender_id && userIdsToFetch.add(r.sender_id));
        sentRows.forEach((r) => r.receiver_id && userIdsToFetch.add(r.receiver_id));
        friendRows.forEach((r) => {
          const friendId = r.sender_id === user.id ? r.receiver_id : r.sender_id;
          if (friendId) userIdsToFetch.add(friendId);
        });

        // Fetch profiles in batch
        const profileMap = new Map();
        if (userIdsToFetch.size > 0) {
          const { data: profilesData } = await getProfilesByIds(Array.from(userIdsToFetch));
          if (profilesData && Array.isArray(profilesData)) {
            profilesData.forEach((p) => {
              if (p && p.id) profileMap.set(p.id, p);
            });
          }
        }

        // Map Received Requests
        const formattedReceived = recRows.map((r) => {
          const p = profileMap.get(r.sender_id) || {};
          const fallbackName = p.full_name || 'HUST Peer';
          return {
            id: r.id,
            sender_id: r.sender_id,
            full_name: fallbackName,
            avatar_url:
              p.avatar_url ||
              `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(fallbackName)}`,
            faculty: p.faculty || p.major || 'HUST Student',
            role: formatRole(p.role),
            bio: p.bio || '',
            interests: parseTags(p.interests),
            time: formatTimeAgo(r.created_at)
          };
        });

        // Map Sent Requests
        const formattedSent = sentRows.map((r) => {
          const p = profileMap.get(r.receiver_id) || {};
          const fallbackName = p.full_name || 'HUST Peer';
          return {
            id: r.id,
            receiver_id: r.receiver_id,
            full_name: fallbackName,
            avatar_url:
              p.avatar_url ||
              `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(fallbackName)}`,
            faculty: p.faculty || p.major || 'HUST Student',
            role: formatRole(p.role),
            bio: p.bio || '',
            interests: parseTags(p.interests),
            sentTime: formatTimeAgo(r.created_at),
            status: 'Pending...'
          };
        });

        // Map Friends
        const formattedFriends = friendRows.map((r) => {
          const friendId = r.sender_id === user.id ? r.receiver_id : r.sender_id;
          const p = profileMap.get(friendId) || {};
          const fallbackName = p.full_name || 'HUST Friend';
          return {
            id: friendId,
            requestId: r.id,
            full_name: fallbackName,
            avatar_url:
              p.avatar_url ||
              `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(fallbackName)}`,
            faculty: p.faculty || p.major || 'HUST Student',
            role: formatRole(p.role),
            bio: p.bio || '',
            interests: parseTags(p.interests),
            status: 'Active on HUSTMATE',
            isOnline: true,
            matchedDate: r.created_at ? formatTimeAgo(r.created_at) : 'Connected'
          };
        });

        if (isMounted) {
          setReceivedRequests(formattedReceived);
          setSentRequests(formattedSent);
          setFriends(formattedFriends);
          setConnectionsLoading(false);
        }
      } catch (err) {
        console.error('Exception fetching connections:', err);
        if (isMounted) setConnectionsLoading(false);
      }
    }

    loadProfileAndConnections();

    return () => {
      isMounted = false;
    };
  }, [user, refreshKey]);

  const handleManualRefresh = () => {
    setConnectionsLoading(true);
    setRefreshKey((k) => k + 1);
  };

  // 3. Action: Accept Received Friend Request
  const handleAcceptRequest = async (request) => {
    try {
      const { error } = await supabase
        .from('friend_requests')
        .update({ status: 'accepted' })
        .eq('id', request.id);

      if (error) {
        console.error('Error accepting friend request:', error.message);
        toast.error(`Failed to accept: ${error.message}`);
        return;
      }

      // Remove from received requests
      setReceivedRequests((prev) => prev.filter((r) => r.id !== request.id));

      // Add to friends list
      const newFriend = {
        id: request.sender_id,
        requestId: request.id,
        full_name: request.full_name,
        avatar_url: request.avatar_url,
        faculty: request.faculty,
        role: request.role,
        bio: request.bio,
        interests: request.interests,
        status: 'Active now',
        isOnline: true,
        matchedDate: 'Just now'
      };

      setFriends((prev) => [newFriend, ...prev]);

      toast.success(`You and ${request.full_name} are now connected!`, {
        icon: '🎉',
        duration: 3500
      });
    } catch (err) {
      console.error('Exception accepting request:', err);
      toast.error('An unexpected error occurred.');
    }
  };

  // 4. Action: Decline Received Friend Request
  const handleDeclineRequest = async (request) => {
    try {
      const { error } = await supabase
        .from('friend_requests')
        .update({ status: 'declined' })
        .eq('id', request.id);

      if (error) {
        console.error('Error declining friend request:', error.message);
        toast.error(`Failed to decline: ${error.message}`);
        return;
      }

      setReceivedRequests((prev) => prev.filter((r) => r.id !== request.id));

      toast(`Declined request from ${request.full_name}.`, {
        icon: '👋',
        duration: 2500
      });
    } catch (err) {
      console.error('Exception declining request:', err);
      toast.error('An unexpected error occurred.');
    }
  };

  // 5. Action: Withdraw Sent Request
  const handleCancelSentRequest = async (request) => {
    try {
      const { error } = await supabase
        .from('friend_requests')
        .delete()
        .eq('id', request.id);

      if (error) {
        console.error('Error withdrawing request:', error.message);
        toast.error(`Failed to withdraw: ${error.message}`);
        return;
      }

      setSentRequests((prev) => prev.filter((r) => r.id !== request.id));

      toast(`Withdrew request to ${request.full_name}.`, {
        icon: '↩️',
        duration: 2500
      });
    } catch (err) {
      console.error('Exception withdrawing request:', err);
      toast.error('An unexpected error occurred.');
    }
  };

  // 6. Action: Open Chat with Friend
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
                <div className="text-2xl font-black text-red-600">
                  {connectionsLoading ? '...' : friends.length}
                </div>
                <div className="text-[11px] font-semibold text-gray-600 uppercase tracking-wider mt-0.5">
                  Friends
                </div>
              </div>

              <div className="bg-gray-50 rounded-2xl p-3 text-center border border-gray-100/80">
                <div className="text-2xl font-black text-amber-600">
                  {connectionsLoading ? '...' : receivedRequests.length}
                </div>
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
                    {connectionsLoading ? '...' : `${friends.length + receivedRequests.length} Total`}
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-0.5">
                  Manage your matches, review invitations, and stay connected with peer study buddies.
                </p>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-auto">
                <button
                  type="button"
                  onClick={handleManualRefresh}
                  disabled={connectionsLoading}
                  className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-gray-100 rounded-lg transition cursor-pointer text-xs flex items-center gap-1 font-medium disabled:opacity-40"
                  title="Refresh connections"
                >
                  <span className={connectionsLoading ? 'animate-spin' : ''}>🔄</span>
                  <span>Refresh</span>
                </button>

                {onNavigateToFindPeers && (
                  <button
                    type="button"
                    onClick={onNavigateToFindPeers}
                    className="text-xs font-semibold text-red-600 hover:text-red-700 flex items-center gap-1 cursor-pointer ml-1"
                  >
                    <span>Find Peers</span>
                    <span>→</span>
                  </button>
                )}
              </div>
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
              {connectionsLoading ? (
                <div className="py-20 flex flex-col items-center justify-center space-y-3">
                  <div className="w-8 h-8 border-3 border-red-600 border-t-transparent rounded-full animate-spin" />
                  <p className="text-xs text-gray-500 font-medium">Loading connections...</p>
                </div>
              ) : (
                <>
                  {/* TAB 1: MY FRIENDS */}
                  {activeTab === 'friends' && (
                    <div className="space-y-3.5">
                      {friends.length === 0 ? (
                        <div className="text-center py-12 px-4 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                          <div className="w-14 h-14 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-3 text-2xl font-bold">
                            👥
                          </div>
                          <h3 className="text-sm font-bold text-gray-800">No friends connected yet</h3>
                          <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
                            Head over to Find Peers to connect with local and international students at HUST!
                          </p>
                          {onNavigateToFindPeers && (
                            <button
                              type="button"
                              onClick={onNavigateToFindPeers}
                              className="mt-4 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-xl transition cursor-pointer shadow-xs"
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
                                  onError={(e) => {
                                    e.currentTarget.src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(
                                      friend.full_name
                                    )}`;
                                  }}
                                />
                                {friend.isOnline && (
                                  <span
                                    className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-emerald-500 border-2 border-white rounded-full"
                                    title="Active"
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
                              <span className="text-[10px] text-gray-400">{friend.matchedDate}</span>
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
                            You have no pending received invitations. New incoming friend requests will appear right here.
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
                                  onError={(e) => {
                                    e.currentTarget.src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(
                                      request.full_name
                                    )}`;
                                  }}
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

                            {request.bio && (
                              <div className="bg-amber-50/70 border border-amber-100 rounded-xl p-2.5 text-xs text-amber-900 italic">
                                &ldquo;{request.bio}&rdquo;
                              </div>
                            )}

                            {/* Interests Badges */}
                            {request.interests && request.interests.length > 0 && (
                              <div className="flex items-center gap-1.5 flex-wrap">
                                {request.interests.map((item, i) => (
                                  <span
                                    key={i}
                                    className="text-[10px] bg-gray-100 text-gray-700 px-2 py-0.5 rounded-full font-medium"
                                  >
                                    {item}
                                  </span>
                                ))}
                              </div>
                            )}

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
                              className="mt-4 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-xl transition cursor-pointer shadow-xs"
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
                                onError={(e) => {
                                  e.currentTarget.src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(
                                    req.full_name
                                  )}`;
                                }}
                              />
                              <div className="space-y-0.5">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <h4 className="text-sm font-bold text-gray-900">{req.full_name}</h4>
                                  <span className="text-[10px] px-2 py-0.5 bg-gray-100 text-gray-700 rounded-md font-medium">
                                    {req.role}
                                  </span>
                                </div>
                                <p className="text-xs text-gray-600">{req.faculty}</p>
                                <span className="text-[10px] text-gray-400">Sent {req.sentTime}</span>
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
                </>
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
