import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '../supabase-client';

export function useMessages(userId, friendId) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const requestId = useRef(0);
  const activeFriend = useRef(null);

  const load = useCallback(async () => {
    if (!userId || !friendId) return;
    const currentRequest = ++requestId.current;
    if (activeFriend.current !== friendId) {
      activeFriend.current = friendId;
      setMessages([]);
    }
    setLoading(true);
    const { data, error: queryError } = await supabase.from('messages').select('id,sender_id,recipient_id,content,created_at')
      .or(`and(sender_id.eq.${userId},recipient_id.eq.${friendId}),and(sender_id.eq.${friendId},recipient_id.eq.${userId})`)
      .order('created_at', { ascending: true });
    if (currentRequest !== requestId.current) return;
    setLoading(false);
    if (queryError) setError(queryError.message);
    else {
      setError('');
      setMessages((old) => {
        const merged = new Map([...(data || []), ...old].map((item) => [item.id, item]));
        return [...merged.values()].sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
      });
    }
  }, [userId, friendId]);

  useEffect(() => {
    if (!userId || !friendId) return;
    Promise.resolve().then(load);
    const channel = supabase.channel(`messages-${userId}-${friendId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `recipient_id=eq.${userId}` }, (payload) => {
        if (payload.new.sender_id === friendId) setMessages((old) => old.some((item) => item.id === payload.new.id) ? old : [...old, payload.new]);
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `sender_id=eq.${userId}` }, (payload) => {
        if (payload.new.recipient_id === friendId) setMessages((old) => old.some((item) => item.id === payload.new.id) ? old : [...old, payload.new]);
      }).subscribe();
    const onFocus = () => load();
    window.addEventListener('focus', onFocus);
    return () => { supabase.removeChannel(channel); window.removeEventListener('focus', onFocus); };
  }, [userId, friendId, load]);

  const send = async (content) => {
    if (!userId || !friendId || !content.trim()) return false;
    const { data, error: insertError } = await supabase.from('messages')
      .insert({ sender_id: userId, recipient_id: friendId, content: content.trim() })
      .select('id,sender_id,recipient_id,content,created_at').single();
    if (insertError) { setError(insertError.message); return false; }
    setMessages((old) => old.some((item) => item.id === data.id) ? old : [...old, data]);
    setError('');
    return true;
  };

  return { messages, loading, error, send, reload: load };
}
