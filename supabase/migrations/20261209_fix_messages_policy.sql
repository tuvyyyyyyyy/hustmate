-- Run once in the Supabase SQL Editor on projects that already ran
-- 20261208_hustmate_community.sql. Keeps the friend-only message rule,
-- and allows either member of an accepted friendship to send.

drop policy if exists messages_send_to_friend on public.messages;
create policy messages_send_to_friend on public.messages for insert to authenticated
  with check (auth.uid() = sender_id and exists (
    select 1 from public.friend_requests f where f.status = 'accepted'
      and ((f.sender_id = auth.uid() and f.receiver_id = recipient_id)
        or (f.receiver_id = auth.uid() and f.sender_id = recipient_id))
  ));
