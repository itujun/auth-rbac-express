import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL tidak ditemukan di environment variables");
}

// max: jumlah koneksi maksimal di connection pool
const queryClient = postgres(connectionString, { max: 10 });

// `schema` di-pass supaya bisa pakai relational query API (db.query.users.findMany, dst)
export const db = drizzle(queryClient, { schema });

export type Database = typeof db;
