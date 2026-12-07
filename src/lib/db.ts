import { Pool, types } from "pg";

// Kolom DATE dikembalikan sebagai string YYYY-MM-DD agar aman dari pergeseran zona waktu.
types.setTypeParser(1082, (value) => value);
// NUMERIC dikembalikan sebagai number supaya perhitungan harga simpel.
types.setTypeParser(1700, (value) => (value === null ? null : Number(value)));

const globalForDb = globalThis as unknown as { titipinPool?: Pool };

export const pool =
  globalForDb.titipinPool ??
  new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 10,
    idleTimeoutMillis: 30_000,
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.titipinPool = pool;
}

export async function query<T extends Record<string, unknown>>(
  text: string,
  params: unknown[] = [],
): Promise<T[]> {
  const result = await pool.query(text, params);
  return result.rows as T[];
}
