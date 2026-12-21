import { neon } from "@neondatabase/serverless";

type Sql = (strings: TemplateStringsArray, ...values: unknown[]) => Promise<Record<string, unknown>[]>;

function localSql(url: string): Sql {
  // Local development against a plain Postgres (no Neon HTTP endpoint). Not used on Vercel.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { Pool } = require("pg") as typeof import("pg");
  const pool = new Pool({ connectionString: url });
  return async (strings, ...values) => {
    const text = strings.reduce((acc, s, i) => acc + s + (i < values.length ? `$${i + 1}` : ""), "");
    const res = await pool.query(text, values);
    return res.rows;
  };
}

function createSql(): Sql {
  if (process.env.LOCAL_DATABASE_URL) return localSql(process.env.LOCAL_DATABASE_URL);
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");
  return neon(process.env.DATABASE_URL) as unknown as Sql;
}

export const sql = createSql();
