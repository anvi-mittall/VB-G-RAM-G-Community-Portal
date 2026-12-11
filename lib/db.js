import pg from 'pg';

// One place to build the PostgreSQL pool. Works with DATABASE_URL (Render, Railway, Neon...)
// or with the separate DB_* variables used for local development.
export function createPool(env = process.env) {
  const max = Number(env.DB_POOL_MAX || 10);
  if (env.DATABASE_URL) {
    return new pg.Pool({ connectionString: env.DATABASE_URL, max, ssl: env.DB_SSL === 'false' ? false : { rejectUnauthorized: false } });
  }
  return new pg.Pool({
    user: env.DB_USER || 'postgres', host: env.DB_HOST || 'localhost', database: env.DB_NAME || 'mgnregs_portal',
    password: env.DB_PASSWORD, port: Number(env.DB_PORT || 5432), max,
  });
}
