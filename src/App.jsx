import { useState, useEffect } from 'react';
import Register from './register';
import MatchingCard from './matching-card';
import AIChatBuddy from './ai-chat-buddy';
import { supabase } from '../supabase-client';

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Tự động kiểm tra phiên đăng nhập sẵn có
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  if (!user) {
    return <Register onLoginSuccess={(loggedInUser) => setUser(loggedInUser)} />;
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6 relative">
      <header className="flex justify-between items-center max-w-4xl mx-auto mb-6">
        <h1 className="text-xl font-bold text-red-700">HUSTMATE Platform</h1>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-600">{user.email}</span>
          <button
            onClick={handleLogout}
            className="text-xs bg-gray-200 hover:bg-gray-300 px-3 py-1.5 rounded"
          >
            Đăng xuất
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto">
        {/* Render thẻ Matching đã code */}
        <MatchingCard />
      </main>

      {/* Widget chatbox AI ở góc màn hình */}
      <div className="fixed bottom-4 right-4">
        <AIChatBuddy />
      </div>
    </div>
  );
}

export default App;