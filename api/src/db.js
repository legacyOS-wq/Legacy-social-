import pg from 'pg';

if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL missing');
const u = new URL(process.env.DATABASE_URL);
u.searchParams.delete('sslmode');
u.searchParams.delete('channel_binding');

export const pool = new pg.Pool({
  connectionString: u.toString(),
  ssl: { rejectUnauthorized: true },
  max: 5
});

export async function ensureSchema() {
  await pool.query(`CREATE TABLE IF NOT EXISTS users (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    username text NOT NULL,
    email text NOT NULL,
    password_hash text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
  )`);
  await pool.query('CREATE UNIQUE INDEX IF NOT EXISTS users_username_key ON users (lower(username))');
  await pool.query('CREATE UNIQUE INDEX IF NOT EXISTS users_email_key ON users (lower(email))');
  await pool.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS display_name text');
  await pool.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS bio text');
  await pool.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS verified boolean NOT NULL DEFAULT false');
  await pool.query(`CREATE TABLE IF NOT EXISTS follows (
    follower_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    following_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (follower_id, following_id),
    CHECK (follower_id <> following_id)
  )`);
  await pool.query('CREATE INDEX IF NOT EXISTS follows_following_idx ON follows (following_id)');
}
