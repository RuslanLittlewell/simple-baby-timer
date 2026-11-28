import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';

const childScreenUrl = new URL('../src/features/children/child-select-screen.tsx', import.meta.url);
const shareChildUrl = new URL('../src/hooks/use-share-child.ts', import.meta.url);
const menuUrl = new URL('../src/components/mobile-menu.tsx', import.meta.url);

test('confirmed session loss activates the global auth gate and stops the child action', () => {
  const source = readFileSync(shareChildUrl, 'utf8');
  const verifyStart = source.indexOf('export async function verifyProtectedAction');
  const verifyEnd = source.indexOf('\n}\n', verifyStart);
  const verifySource = source.slice(verifyStart, verifyEnd);
  const verification = verifySource.indexOf("verifyAccount('protected-action')");
  const signedInExit = verifySource.indexOf("if (account === 'ok') return true;", verification);
  const confirmation = verifySource.indexOf('confirmAccountLoss(verificationEpoch, account)', signedInExit);
  const claim = verifySource.indexOf('claimMissingEffects(verificationEpoch)', confirmation);
  const gateActivation = verifySource.indexOf('setAuthRequired(true)', claim);
  const refusal = verifySource.indexOf('return false;', gateActivation);

  assert.ok(verification >= 0);
  assert.ok(signedInExit > verification);
  assert.ok(confirmation > signedInExit);
  assert.ok(claim > confirmation);
  assert.ok(gateActivation > claim);
  assert.ok(refusal > gateActivation);
});

test('signed-in join and share routing remains connected', () => {
  const screen = readFileSync(childScreenUrl, 'utf8');
  const menu = readFileSync(menuUrl, 'utf8');
  const hook = readFileSync(shareChildUrl, 'utf8');

  // Sharing: verified account first, then Premium (or the paywall), then the code.
  assert.match(hook, /if \(!\(await verifyProtectedAction\(\)\)\) return;/);
  assert.match(hook, /hasProAccess\(useAppStore\.getState\(\), childId\)/);
  assert.match(hook, /if \(unlocked\) setSharingChildId\(childId\)/);
  assert.match(screen, /onShare=\{\(\) => void requestShare\(child\.id\)\}/);
  assert.match(menu, /requestShare\(shareableChild\.id\)/);

  // Joining by code still needs a verified account.
  assert.match(screen, /if \(await verifyProtectedAction\(\)\) setEnteringCode\(true\)/);
});

test('only the creator of a child can share it, from the cards and the menu', () => {
  const screen = readFileSync(childScreenUrl, 'utf8');
  const menu = readFileSync(menuUrl, 'utf8');
  const hook = readFileSync(shareChildUrl, 'utf8');

  assert.match(hook, /!child\.remoteId \|\| child\.isOwner === true/);
  assert.match(screen, /canManage=\{canShareChild\(child\)\}/);
  assert.match(menu, /activeChild && canShareChild\(activeChild\) \? activeChild : null/);
});

test('duplicate auth modal and its pending-action connections are removed', () => {
  const source = readFileSync(childScreenUrl, 'utf8');
  const modalUrl = new URL(
    '../src/features/children/components/auth-modal.tsx',
    import.meta.url,
  );

  assert.equal(existsSync(modalUrl), false);
  assert.doesNotMatch(source, /AuthModal|auth-modal|pendingAction|setPendingAction/);
  assert.doesNotMatch(source, /syncNow/);
});

test('onboarding and root authentication still use the shared auth form', () => {
  const rootSource = readFileSync(new URL('../src/app/_layout.tsx', import.meta.url), 'utf8');
  const onboardingSource = readFileSync(
    new URL('../src/features/onboarding/auth-screen.tsx', import.meta.url),
    'utf8',
  );
  const authFormUrl = new URL(
    '../src/features/children/components/auth-form.tsx',
    import.meta.url,
  );

  assert.equal(existsSync(authFormUrl), true);
  assert.match(rootSource, /onboardingComplete && authRequired/);
  assert.match(rootSource, /<OnboardingAuthScreen/);
  assert.match(onboardingSource, /<AuthForm onSignedIn=\{onSignedIn\}/);
});
