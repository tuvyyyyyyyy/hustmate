import { useEffect, useState } from 'react';
import { supabase } from '../supabase-client';
import { getProfilesByIds } from './profile-service';
import { useMessages } from './use-messages';
import { useLanguage } from './use-language';

export default function MessagesPage({ user, selectedFriendId }) {
  const { t, language } = useLanguage();
  const [friends, setFriends] = useState([]);
  const [friendId, setFriendId] = useState(selectedFriendId);
  const [input, setInput] = useState('');
  const { messages, loading, error, send } = useMessages(user.id, friendId);

  useEffect(() => {
    let active = true;
    (async () => {
      const { data, error: requestError } = await supabase.from('friend_requests').select('sender_id,receiver_id')
        .eq('status', 'accepted').or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`);
      if (requestError || !active) return;
      const ids = [...new Set((data || []).map((row) => row.sender_id === user.id ? row.receiver_id : row.sender_id))];
      const { data: profiles } = await getProfilesByIds(ids);
      if (active) setFriends(ids.map((id) => profiles?.find((item) => item.id === id) || { id, full_name: 'HUST Peer' }));
    })();
    return () => { active = false; };
  }, [user.id]);

  const submit = async (event) => {
    event.preventDefault();
    if (await send(input)) setInput('');
  };

  return <div className="grid md:grid-cols-[240px_1fr] min-h-[600px] bg-white border rounded-2xl overflow-hidden">
    <aside className="border-r p-4 space-y-2"><h2 className="text-xl font-bold mb-4">{t('Messages')}</h2>
      {friends.length === 0 && <p className="text-sm text-gray-500">{t('Connect with a peer to start chatting.')}</p>}
      {friends.map((friend) => <button key={friend.id} onClick={() => setFriendId(friend.id)} className={`w-full text-left rounded-xl p-3 text-sm ${friendId === friend.id ? 'bg-red-50 text-red-700' : 'hover:bg-gray-50'}`}>{friend.full_name || 'HUST Peer'}</button>)}
    </aside>
    <section className="flex flex-col min-h-[600px]">
      {friendId ? <>
        <div className="p-4 border-b font-bold">{friends.find((item) => item.id === friendId)?.full_name || 'HUST Peer'}</div>
        <div className="flex-1 p-4 space-y-3 overflow-y-auto max-h-[490px]">
          {loading && <p className="text-sm text-gray-500">{t('Loading messages...')}</p>}
          {error && <p className="text-sm text-red-600">{error}</p>}
          {!loading && !error && messages.length === 0 && <p className="text-sm text-gray-500">{t('No messages yet. Say hello!')}</p>}
          {messages.map((message) => <div key={message.id} className={`flex ${message.sender_id === user.id ? 'justify-end' : 'justify-start'}`}><div className={`rounded-2xl p-3 max-w-[80%] text-sm ${message.sender_id === user.id ? 'bg-red-600 text-white' : 'bg-gray-100'}`}><p>{message.content}</p><time className="text-[10px] opacity-70">{new Date(message.created_at).toLocaleString(language === 'vi' ? 'vi-VN' : 'en-GB')}</time></div></div>)}
        </div>
        <form onSubmit={submit} className="p-3 border-t flex gap-2"><input value={input} onChange={(event) => setInput(event.target.value)} placeholder={t('Type a message...')} className="flex-1 border rounded-xl p-2 text-sm" /><button disabled={!input.trim()} className="bg-red-600 text-white px-4 rounded-xl disabled:opacity-50">{t('Send')}</button></form>
      </> : <div className="flex-1 flex items-center justify-center text-gray-500 text-sm">{t('Select a friend to open a conversation.')}</div>}
    </section>
  </div>;
}
