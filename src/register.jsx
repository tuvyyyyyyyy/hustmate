import { useState } from 'react';
import { supabase } from '../supabase-client';
import { useLanguage } from './use-language';

export default function Register({ onLoginSuccess }) {
  const { t, language, setLanguage } = useLanguage();
  const [isLogin, setIsLogin] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [needsConfirmation, setNeedsConfirmation] = useState(false);

  const handleResendConfirmation = async () => {
    setErrorMsg('');
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: email.trim().toLowerCase(),
      options: { emailRedirectTo: window.location.origin }
    });
    if (error) setErrorMsg(error.message);
    else setSuccessMsg('Confirmation email sent again. Check your inbox and spam folder.');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setNeedsConfirmation(false);

    const normalizedEmail = email.trim().toLowerCase();

    // Validate university email domain
    if (!normalizedEmail.endsWith('@sis.hust.edu.vn')) {
      setErrorMsg('Please use a valid student email (@sis.hust.edu.vn)!');
      return;
    }

    setLoading(true);

    if (isLogin) {
      // Sign In Logic
      const { data, error } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      });
      setLoading(false);

      if (error) {
        if (/email not confirmed/i.test(error.message)) {
          setNeedsConfirmation(true);
          setErrorMsg('Email not confirmed. Open the link sent to your student email, then try again.');
        } else {
          setErrorMsg(`Sign in failed: ${error.message}`);
        }
      } else {
        setSuccessMsg('Signed in successfully!');
        if (onLoginSuccess) onLoginSuccess(data.user);
      }
    } else {
      // Sign Up Logic
      const { data, error } = await supabase.auth.signUp({
        email: normalizedEmail,
        password,
        options: {
          data: { full_name: fullName },
          emailRedirectTo: window.location.origin,
        },
      });
      setLoading(false);

      if (error) {
        setErrorMsg(error.message);
      } else {
        if (data.session) {
          setSuccessMsg('Account created and signed in.');
          onLoginSuccess?.(data.user);
        } else {
          setNeedsConfirmation(true);
          setSuccessMsg('Account created. Check your student email (including spam), open the confirmation link, then sign in.');
        }
      }
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
      <form onSubmit={handleSubmit} className="w-full max-w-md rounded-xl bg-white p-6 shadow-md space-y-4">
        <div className="flex justify-end"><select aria-label={t('Language')} value={language} onChange={(e) => setLanguage(e.target.value)} className="text-xs border rounded-lg p-1"><option value="en">English</option><option value="vi">Tiếng Việt</option></select></div>
        <h2 className="text-2xl font-bold text-center text-red-700">
          HUSTMATE - {t(isLogin ? 'Sign In' : 'Sign Up')}
        </h2>

        {errorMsg && <div className="p-3 text-sm text-red-600 bg-red-100 rounded-lg">{errorMsg}</div>}
        {successMsg && <div className="p-3 text-sm text-green-700 bg-green-100 rounded-lg">{successMsg}</div>}
        {needsConfirmation && <button type="button" onClick={handleResendConfirmation} className="text-sm text-red-700 underline">Resend confirmation email</button>}

        {!isLogin && (
          <div>
            <label className="block text-sm font-medium text-gray-700">{t('Full Name')}</label>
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
          <label className="block text-sm font-medium text-gray-700">{t('HUST Student Email')}</label>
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
          <label className="block text-sm font-medium text-gray-700">{t('Password')}</label>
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
          {loading ? 'Processing...' : t(isLogin ? 'Sign In' : 'Create Account')}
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
            {t(isLogin ? "Don't have an account? Sign up" : 'Already have an account? Sign in')}
          </button>
        </div>
      </form>
    </div>
  );
}
