import 'dotenv/config';
import pg from 'pg';

const { Pool } = pg;

console.log('DB settings present:', {
  host: Boolean(process.env.DB_HOST),
  port: Boolean(process.env.DB_PORT),
  user: Boolean(process.env.DB_USER),
  password: Boolean(process.env.DB_PASSWORD),
  database: Boolean(process.env.DB_NAME),
});
console.log('DB_HOST is:', JSON.stringify(process.env.DB_HOST));
const pool = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

pool
  .query('SELECT current_database() AS database, current_user AS username')
  .then(result => {
    console.log('PostgreSQL connected successfully');
    console.log(result.rows[0]);
  })
  .catch(error => {
    console.error('Database connection failed:', error.code, error);
  });

export default pool;
