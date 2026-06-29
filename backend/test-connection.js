import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

console.log('🔍 Checking database configuration:');
console.log('DB_HOST:', process.env.DB_HOST);
console.log('DB_PORT:', process.env.DB_PORT);
console.log('DB_NAME:', process.env.DB_NAME);
console.log('DB_USER:', process.env.DB_USER);
console.log('DB_PASSWORD:', process.env.DB_PASSWORD ? '***' : 'NOT SET');

const pool = new pg.Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

try {
  const result = await pool.query('SELECT COUNT(*) as user_count FROM users');
  console.log('✅ SUCCESS! Found users:', result.rows[0].user_count);
  process.exit(0);
} catch (error) {
  console.error('❌ FAILED!');
  console.error('Error:', error.message);
  process.exit(1);
}