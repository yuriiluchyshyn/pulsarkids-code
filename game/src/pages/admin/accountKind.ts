/**
 * How an account began, for the sources report: a demo by email still not confirmed, a demo confirmed later through
 * Auth0, or an account made by the sign-up straight away. A sign-up confirms the address the moment it creates the
 * account (`AccountService.createParent`); a demo's `confirmedAt` stays null until the parents sign in, so a confirmation
 * well after the creation means the account began as a demo.
 */
export type AccountKind = 'demo' | 'demoConfirmed' | 'account';

/** Longer than a sign-up takes between creating the row and confirming it. */
const SIGN_UP_GAP_MS = 60_000;

export function accountKind(account: { createdAt: string; confirmedAt?: string | null }): AccountKind {
  // Absent (an older API): count it as an ordinary account, as every row was before demos.
  if (account.confirmedAt === undefined) return 'account';
  if (account.confirmedAt === null) return 'demo';
  const gap = new Date(account.confirmedAt).getTime() - new Date(account.createdAt).getTime();
  return gap > SIGN_UP_GAP_MS ? 'demoConfirmed' : 'account';
}
