/** Small regenerating energy pool for normal attempts. Pure functions of (state, now). */
export const ENERGY_MAX = 10;
export const ENERGY_REGEN_MS = 3 * 60 * 1000;

export interface EnergyState {
  charges: number;
  /** Timestamp (ms) from which the next charge is being regenerated. */
  since: number;
}

export function newEnergy(now: number): EnergyState {
  return { charges: ENERGY_MAX, since: now };
}

export function settleEnergy(e: EnergyState, now: number): EnergyState {
  let charges = Math.max(0, Math.min(ENERGY_MAX, Math.floor(e.charges)));
  let since = Number.isFinite(e.since) ? e.since : now;
  if (since > now) since = now; // clock moved backwards: never punish the player
  if (charges >= ENERGY_MAX) return { charges: ENERGY_MAX, since: now };
  const gained = Math.floor((now - since) / ENERGY_REGEN_MS);
  if (gained > 0) {
    charges = Math.min(ENERGY_MAX, charges + gained);
    since = charges >= ENERGY_MAX ? now : since + gained * ENERGY_REGEN_MS;
  }
  return { charges, since };
}

/** Spend one charge for an actual start. Returns null (state unchanged) if empty. */
export function spendEnergy(e: EnergyState, now: number): EnergyState | null {
  const s = settleEnergy(e, now);
  if (s.charges <= 0) return null;
  return { charges: s.charges - 1, since: s.charges >= ENERGY_MAX ? now : s.since };
}

export function msToNextCharge(e: EnergyState, now: number): number {
  const s = settleEnergy(e, now);
  if (s.charges >= ENERGY_MAX) return 0;
  return Math.max(0, ENERGY_REGEN_MS - (now - s.since));
}
