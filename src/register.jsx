import { useState } from 'react';
import { supabase } from '../supabase-client';

export default function Register({ onLoginSuccess }) {
  const [isLogin, setIsLogin] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    // Validate university email domain
    if (!email.endsWith('@sis.hust.edu.vn')) {
      setErrorMsg('Please use a valid student email (@sis.hust.edu.vn)!');
      return;
    }

    setLoading(true);

    if (isLogin) {
      // Sign In Logic
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      setLoading(false);

      if (error) {
        setErrorMsg(`Sign in failed: ${error.message}`);
      } else {
        setSuccessMsg('Signed in successfully!');
        if (onLoginSuccess) onLoginSuccess(data.user);
      }
    } else {
      // Sign Up Logic
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName },
        },
      });
      setLoading(false);

      if (error) {
        setErrorMsg(error.message);
      } else {
        setSuccessMsg('Registration successful! Please switch to Sign In to continue.');
      }
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
      <form onSubmit={handleSubmit} className="w-full max-w-md rounded-xl bg-white p-6 shadow-md space-y-4">
        <h2 className="text-2xl font-bold text-center text-red-700">
          HUSTMATE - {isLogin ? 'Sign In' : 'Sign Up'}
        </h2>

        {errorMsg && <div className="p-3 text-sm text-red-600 bg-red-100 rounded-lg">{errorMsg}</div>}
        {successMsg && <div className="p-3 text-sm text-green-700 bg-green-100 rounded-lg">{successMsg}</div>}

        {!isLogin && (
          <div>
            <label className="block text-sm font-medium text-gray-700">Full Name</label>
            <input
              type="text"
              required={!isLogin}
              className="w-full mt-1 p-2 border rounded-lg focus:ring-red-500 focus:border-red-500"
              placeholder="e.g. John Doe"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700">HUST Student Email</label>
          <input
            type="email"
            required
            className="w-full mt-1 p-2 border rounded-lg focus:ring-red-500 focus:border-red-500"
            placeholder="name.cb123456@sis.hust.edu.vn"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Password</label>
          <input
            type="password"
            required
            className="w-full mt-1 p-2 border rounded-lg focus:ring-red-500 focus:border-red-500"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2 px-4 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg disabled:opacity-50 transition"
        >
          {loading ? 'Processing...' : (isLogin ? 'Sign In' : 'Create Account')}
        </button>

        <div className="text-center pt-2">
          <button
            type="button"
            className="text-sm text-red-600 hover:underline"
            onClick={() => {
              setIsLogin(!isLogin);
              setErrorMsg('');
              setSuccessMsg('');
            }}
          >
            {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
          </button>
        </div>
      </form>
    </div>
  );
}