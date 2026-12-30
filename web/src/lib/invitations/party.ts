/**
 * How many people this invitation is bringing, the guest herself included.
 *
 * Her allowance, unless the event lets her choose and she accepted for fewer —
 * then the pass says what she answered. Never above the allowance: the host
 * may have lowered it after the reply. Display only; the gate still admits up
 * to `Guest.allowedCount`.
 */
export function peopleComing(input: {
  allowedCount: number;
  allowGuestPartySize: boolean;
  /** `Rsvp.partySize` of the latest acceptance, if there is one. */
  replied?: number | null;
}): number {
  const { allowedCount, allowGuestPartySize, replied } = input;
  if (!allowGuestPartySize || !replied || replied < 1) return allowedCount;
  return Math.min(replied, allowedCount);
}
