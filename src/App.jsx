import { useState, useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import Register from './register';
import MatchingCard from './matching-card';
import AIChatBuddy from './ai-chat-buddy';
import EditProfile from './edit-profile';
import HangoutsFeed from './hangouts-feed';
import { supabase } from '../supabase-client';

function App() {
  const [user, setUser] = useState(null);
  const [currentView, setCurrentView] = useState('matching'); // 'matching' | 'hangouts' | 'profile'
  const [profileAvatar, setProfileAvatar] = useState('');
  const [profileName, setProfileName] = useState('');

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
    // Tự động kiểm tra phiên đăng nhập sẵn có
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user);
      if (user) {
        loadUserProfilePreview(user.id);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        loadUserProfilePreview(session.user.id);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setCurrentView('matching');
  };

  if (!user) {
    return (
      <>
        <Toaster position="top-center" />
        <Register onLoginSuccess={(loggedInUser) => setUser(loggedInUser)} />
      </>
    );
  }

  const defaultAvatar = profileAvatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(user.user_metadata?.full_name || user.email || 'HUST')}`;

  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-6 relative font-sans">
      <Toaster position="top-center" />

      {/* Navigation Bar */}
      <header className="bg-white rounded-2xl shadow-sm border border-gray-200/80 max-w-5xl mx-auto mb-6 px-4 py-3 flex flex-col sm:flex-row justify-between items-center gap-3">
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
        <nav className="flex items-center bg-gray-100 p-1 rounded-xl">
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
            <span>Find Peers</span>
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
            <span>Hangouts</span>
          </button>

          <button
            type="button"
            onClick={() => setCurrentView('profile')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              currentView === 'profile'
                ? 'bg-white text-red-700 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <span>✏️</span>
            <span>Edit Profile</span>
          </button>
        </nav>

        {/* User Info & Actions */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setCurrentView('profile')}
            className="flex items-center gap-2 hover:opacity-80 transition cursor-pointer"
            title="Edit your profile"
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
            Sign Out
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-5xl mx-auto">
        {currentView === 'matching' && <MatchingCard />}
        {currentView === 'hangouts' && (
          <HangoutsFeed
            user={user}
            profileName={profileName}
            profileAvatar={profileAvatar}
          />
        )}
        {currentView === 'profile' && (
          <EditProfile
            user={user}
            onCancel={() => setCurrentView('matching')}
            onSaved={(updatedData) => {
              if (updatedData?.avatar_url) {
                setProfileAvatar(updatedData.avatar_url);
              }
              if (updatedData?.full_name) {
                setProfileName(updatedData.full_name);
              }
            }}
          />
        )}
      </main>

      {/* Widget chatbox AI ở góc màn hình */}
      <div className="fixed bottom-4 right-4 z-40">
        <AIChatBuddy />
      </div>
    </div>
  );
}

export default App;