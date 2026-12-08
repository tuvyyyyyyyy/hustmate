import { useState, useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import Register from './register';
import MatchingCard from './matching-card';
import AIChatBuddy from './ai-chat-buddy';
import EditProfile from './edit-profile';
import YourProfile from './your-profile';
import HangoutsFeed from './hangouts-feed';
import LocalGuide from './local-guide';
import OnboardingFlow from './onboarding-flow';
import MessagesPage from './messages-page';
import { useLanguage } from './use-language';
import { getProfileById, parseTags } from './profile-service';
import { supabase } from '../supabase-client';

function App() {
  const { language, setLanguage, t } = useLanguage();
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [onboardingNeeded, setOnboardingNeeded] = useState(false);
  const [selectedFriendId, setSelectedFriendId] = useState(null);
  const [currentView, setCurrentView] = useState('matching'); // 'matching' | 'hangouts' | 'profile' | 'edit-profile'
  const [profileAvatar, setProfileAvatar] = useState('');
  const [profileName, setProfileName] = useState('');
  const [hangoutPrefill, setHangoutPrefill] = useState(null);

  const loadUserProfilePreview = async (userId) => {
    try {
      const { data } = await supabase
        .from('users')
        .select('full_name, avatar_url')
        .eq('id', userId)
        .maybeSingle();
      if (data?.avatar_url) {
        setProfileAvatar(data.avatar_url);
      }
      if (data?.full_name) {
        setProfileName(data.full_name);
      }
    } catch {
      // Non-blocking
    }
  };

  useEffect(() => {
    // Automatically check for active auth session
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user);
      setAuthReady(true);
      if (user) {
        loadUserProfilePreview(user.id);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setAuthReady(true);
      if (session?.user) {
        loadUserProfilePreview(session.user.id);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;
    let active = true;
    getProfileById(user.id).then(({ data, error }) => {
      if (active && !error) setOnboardingNeeded(!localStorage.getItem(`hustmate_onboarded_${user.id}`) && parseTags(data?.interests).length === 0);
    });
    return () => { active = false; };
  }, [user]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setCurrentView('matching');
  };

  // Navigate from Local Guide to creating a Hangout post
  const handleNavigateToHangouts = (place) => {
    let hangoutCategory = '☕ Coffee & Chat';
    if (place.category?.includes('Cheap Eats')) {
      hangoutCategory = '🍜 Food & Street Life';
    } else if (place.category?.includes('Printing')) {
      hangoutCategory = '📚 Study Buddy';
    }

    setHangoutPrefill({
      title: `Hang out at ${place.name}!`,
      category: hangoutCategory,
      location: `${place.name} - ${place.address}`,
      description: `Join me at ${place.name}: ${place.highlight} (Price: ${place.price}).`
    });
    setCurrentView('hangouts');
  };

  if (!authReady) return <div className="min-h-screen flex items-center justify-center">{t('Loading HUSTMATE...')}</div>;

  if (!user) {
    return (
      <>
        <Toaster position="top-center" />
        <Register onLoginSuccess={(loggedInUser) => setUser(loggedInUser)} />
      </>
    );
  }

  if (onboardingNeeded) return <><Toaster position="top-center" /><OnboardingFlow user={user} onDone={() => {
    localStorage.setItem(`hustmate_onboarded_${user.id}`, '1');
    setOnboardingNeeded(false);
  }} /></>;

  const defaultAvatar = profileAvatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(user.user_metadata?.full_name || user.email || 'HUST')}`;

  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-6 relative font-sans">
      <Toaster position="top-center" />

      {/* Navigation Bar */}
      <header className="bg-white rounded-2xl shadow-sm border border-gray-200/80 max-w-6xl mx-auto mb-6 px-4 py-3 flex flex-col sm:flex-row justify-between items-center gap-3">
        {/* Logo & Platform Name */}
        <div 
          onClick={() => setCurrentView('matching')}
          className="flex items-center gap-2 cursor-pointer select-none"
        >
          <div className="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center text-white font-black text-base shadow-sm">
            H
          </div>
          <div>
            <h1 className="text-lg font-bold text-red-700 leading-tight">HUSTMATE</h1>
            <span className="text-[10px] text-gray-400 font-medium tracking-wide uppercase">Cross-Cultural Peer Match</span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex flex-wrap justify-center items-center bg-gray-100 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setCurrentView('matching')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              currentView === 'matching'
                ? 'bg-white text-red-700 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <span>🎯</span>
            <span>{t('Find Peers')}</span>
          </button>

          <button
            type="button"
            onClick={() => setCurrentView('hangouts')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              currentView === 'hangouts'
                ? 'bg-white text-red-700 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <span>☕</span>
            <span>{t('Hangouts')}</span>
          </button>

          <button
            type="button"
            onClick={() => setCurrentView('profile')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              (currentView === 'profile' || currentView === 'edit-profile')
                ? 'bg-white text-red-700 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <span>👤</span>
            <span>{t('Your Profile')}</span>
          </button>
          {[['guide', '📍', 'Campus Guide'], ['messages', '💬', 'Messages'], ['settings', '⚙️', 'Settings']].map(([view, icon, label]) => <button key={view} type="button" onClick={() => setCurrentView(view)} className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold ${currentView === view ? 'bg-white text-red-700 shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}><span>{icon}</span><span>{t(label)}</span></button>)}
        </nav>

        {/* User Info & Actions */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setCurrentView('profile')}
            className="flex items-center gap-2 hover:opacity-80 transition cursor-pointer"
            title="Your Profile"
          >
            <img
              src={defaultAvatar}
              alt="Avatar"
              className="w-7 h-7 rounded-full border border-gray-200 object-cover bg-white"
            />
            <span className="text-xs text-gray-700 font-medium max-w-[120px] truncate hidden md:inline">
              {profileName || user.user_metadata?.full_name || user.email}
            </span>
          </button>

          <button
            onClick={handleLogout}
            className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1.5 rounded-lg font-medium transition cursor-pointer"
          >
            {t('Sign Out')}
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-6xl mx-auto">
        {/* Peer discovery */}
        {currentView === 'matching' && (
          <div className="flex flex-col items-center gap-4">
            <h2 className="text-2xl font-bold text-gray-900">{t('Find Peers')}</h2>
            <section className="w-full flex flex-col items-center">
              <MatchingCard user={user} />
            </section>
          </div>
        )}
        {currentView === 'guide' && <LocalGuide onNavigateToHangouts={handleNavigateToHangouts} />}
        {currentView === 'messages' && <MessagesPage user={user} selectedFriendId={selectedFriendId} />}
        {currentView === 'settings' && <section className="max-w-xl mx-auto bg-white rounded-2xl border p-6 space-y-4"><h2 className="text-xl font-bold">{t('Settings')}</h2><label className="block text-sm font-semibold">{t('Language')}</label><p className="text-sm text-gray-600">{t('Choose the language used in the app.')}</p><select value={language} onChange={(e) => setLanguage(e.target.value)} className="border rounded-xl p-2"><option value="en">English</option><option value="vi">Tiếng Việt</option></select></section>}

        {/* Tab 2: Hangouts Feed */}
        {currentView === 'hangouts' && (
          <HangoutsFeed
            key={hangoutPrefill ? hangoutPrefill.location : 'hangouts'}
            user={user}
            profileName={profileName}
            profileAvatar={profileAvatar}
            initialPrefill={hangoutPrefill}
            onClearPrefill={() => setHangoutPrefill(null)}
          />
        )}

        {/* Tab 3: Your Profile */}
        {currentView === 'profile' && (
          <YourProfile
            user={user}
            onEditProfile={() => setCurrentView('edit-profile')}
            onNavigateToFindPeers={() => setCurrentView('matching')}
            onOpenMessages={(friendId) => { setSelectedFriendId(friendId); setCurrentView('messages'); }}
          />
        )}

        {/* Sub-page: Edit Profile (accessed via "✏️ Edit Profile" from YourProfile) */}
        {currentView === 'edit-profile' && (
          <EditProfile
            user={user}
            onCancel={() => setCurrentView('profile')}
            onSaved={(updatedData) => {
              if (updatedData?.avatar_url) {
                setProfileAvatar(updatedData.avatar_url);
              }
              if (updatedData?.full_name) {
                setProfileName(updatedData.full_name);
              }
              setCurrentView('profile');
            }}
          />
        )}
      </main>

      {/* Floating AI Chat Buddy Widget */}
      <div className="fixed bottom-4 right-4 z-40">
        <AIChatBuddy />
      </div>
    </div>
  );
}

export default App;
