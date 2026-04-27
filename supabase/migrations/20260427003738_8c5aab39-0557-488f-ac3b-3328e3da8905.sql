
DROP POLICY IF EXISTS "System inserts referrals" ON public.referrals;
CREATE POLICY "System inserts referrals" ON public.referrals FOR INSERT
  WITH CHECK (
    auth.uid() = referrer_id
    OR auth.uid() = referred_id
    OR public.is_admin(auth.uid())
  );
