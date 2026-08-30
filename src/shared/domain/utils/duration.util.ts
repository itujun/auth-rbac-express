/**
 * Parse string durasi sederhana seperti "15m", "7d", "1h", "30s" ke
 * jumlah milliseconds. Pure function, tidak bergantung library apapun,
 * jadi aman ditaruh di shared/domain (boleh dipakai lintas modul & layer).
 *
 * Dipakai untuk menghitung `expiresAt` dari env JWT_ACCESS_EXPIRES_IN /
 * JWT_REFRESH_EXPIRES_IN yang formatnya string seperti ini.
 */
const UNIT_TO_MS: Record<string, number> = {
  s: 1000,
  m: 60 * 1000,
  h: 60 * 60 * 1000,
  d: 24 * 60 * 60 * 1000,
};

export const parseDurationToMs = (duration: string): number => {
  const match = /^(\d+)(s|m|h|d)$/.exec(duration.trim());

  if (!match) {
    throw new Error(
      `Format durasi tidak valid: "${duration}". Gunakan format seperti "15m", "7d", "1h".`,
    );
  }

  const [, value, unit] = match;
  return Number(value) * UNIT_TO_MS[unit];
};

export const addDurationToDate = (base: Date, duration: string): Date => {
  return new Date(base.getTime() + parseDurationToMs(duration));
};
