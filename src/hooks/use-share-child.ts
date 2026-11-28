import { useCallback, useState } from 'react';

import { useProPaywall } from '@/hooks/use-pro-paywall';
import { authGeneration } from '@/lib/auth-generation';
import { hasProAccess } from '@/lib/pro-access';
import { confirmAccountLoss, verifyAccount } from '@/lib/supabase';
import { useAppStore } from '@/state/app-state';

/**
 * Sharing and joining by code act on the account, so it must still exist.
 * A lost account sends the user back to sign-in instead of running the action.
 */
export async function verifyProtectedAction(): Promise<boolean> {
  const verificationEpoch = authGeneration.verificationSnapshot();
  const account = await verifyAccount('protected-action');
  if (account === 'ok') return true;
  if (
    await confirmAccountLoss(verificationEpoch, account) &&
    authGeneration.claimMissingEffects(verificationEpoch)
  ) {
    useAppStore.getState().setAuthRequired(true);
  }
  return false;
}

/** Only the child's creator hands out its invite code. */
export const canShareChild = (child: { remoteId?: string; isOwner?: boolean }) =>
  !child.remoteId || child.isOwner === true;

/** Opens a child's invite code once the account is verified and Premium is on. */
export function useShareChild() {
  const openPaywall = useProPaywall();
  const [sharingChildId, setSharingChildId] = useState<string | null>(null);

  const requestShare = useCallback(
    async (childId: string) => {
      if (!(await verifyProtectedAction())) return;
      if (hasProAccess(useAppStore.getState(), childId)) {
        setSharingChildId(childId);
        return;
      }
      openPaywall((unlocked) => {
        if (unlocked) setSharingChildId(childId);
      });
    },
    [openPaywall],
  );

  const closeShare = useCallback(() => setSharingChildId(null), []);

  return { sharingChildId, requestShare, closeShare };
}
