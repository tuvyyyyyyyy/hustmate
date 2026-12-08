import { useState } from 'react';
import toast from 'react-hot-toast';
import { supabase } from '../supabase-client';
import { useLanguage } from './use-language';

const SUGGESTIONS = ['Study Buddy', 'Language Exchange', 'Coffee', 'Sports', 'Robotics', 'AI', 'Travel', 'Vietnamese Culture'];

export default function OnboardingFlow({ user, onDone }) {
  const { t, language } = useLanguage();
  const [step, setStep] = useState(0);
  const [interests, setInterests] = useState([]);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    const { data: existing } = await supabase.from('users').select('id').eq('id', user.id).maybeSingle();
    const payload = existing ? { id: user.id, interests } : {
      id: user.id, email: user.email,
      full_name: user.user_metadata?.full_name || user.email?.split('@')[0], interests
    };
    let { error } = await supabase.from('users').upsert(payload, { onConflict: 'id' });
    if (error && (error.code === '42804' || error.message?.includes('array'))) {
      ({ error } = await supabase.from('users').upsert({ ...payload, interests: interests.join(', ') }, { onConflict: 'id' }));
    }
    setSaving(false);
    if (error) return toast.error(`Could not save interests: ${error.message}`);
    setStep(1);
  };

  return <div className="min-h-[75vh] flex items-center justify-center p-4">
    <div className="bg-white border rounded-3xl shadow-lg p-7 w-full max-w-lg space-y-5">
      <span className="text-xs font-bold text-red-700">HUSTMATE · {step + 1}/2</span>
      {step === 0 ? <>
        <h2 className="text-2xl font-bold">{t('What are you interested in?')}</h2>
        <p className="text-sm text-gray-600">{t('Choose a few topics so we can show relevant peers and hangouts. You can edit these later.')}</p>
        <div className="flex flex-wrap gap-2">{SUGGESTIONS.map((tag) => <button key={tag} type="button" onClick={() => setInterests((old) => old.includes(tag) ? old.filter((item) => item !== tag) : [...old, tag])} className={`px-3 py-2 rounded-xl border text-sm ${interests.includes(tag) ? 'bg-red-600 text-white' : 'bg-white text-gray-700'}`}>{tag}</button>)}</div>
        <button disabled={saving || interests.length === 0} onClick={save} className="w-full rounded-xl bg-red-600 text-white p-3 font-bold disabled:opacity-50">{saving ? 'Saving...' : t('Continue')}</button>
      </> : <>
        <h2 className="text-2xl font-bold">{t('Welcome to HUSTMATE')}</h2>
        <ol className="space-y-3 text-sm text-gray-700 list-decimal pl-5">
          {language === 'vi' ? <>
            <li><strong>Tìm bạn:</strong> xem sinh viên được xếp theo sở thích chung và gửi lời mời kết nối.</li>
            <li><strong>Hoạt động:</strong> tìm, đăng và tham gia hoạt động cùng sinh viên khác.</li>
            <li><strong>Tin nhắn:</strong> trò chuyện sau khi lời mời kết bạn được chấp nhận.</li>
            <li><strong>Cẩm nang quanh trường:</strong> khám phá địa điểm hữu ích gần HUST.</li>
            <li><strong>Hồ sơ:</strong> thêm mục tiêu, ngôn ngữ và thời gian rảnh để ghép bạn phù hợp hơn.</li>
          </> : <>
            <li><strong>Find Peers:</strong> see students ranked by shared interests, then send a connection request.</li>
            <li><strong>Hangouts:</strong> find or post activities and join other students.</li>
            <li><strong>Messages:</strong> chat with friends after they accept your request.</li>
            <li><strong>Campus Guide:</strong> discover useful places near HUST.</li>
            <li><strong>Your Profile:</strong> add goals, languages and availability for better matches.</li>
          </>}
        </ol>
        <button onClick={onDone} className="w-full rounded-xl bg-red-600 text-white p-3 font-bold">{t('Start exploring')}</button>
      </>}
    </div>
  </div>;
}
