// import 'dotenv/config';
// import pg from 'pg';

// const { Pool } = pg;
// const url = process.env.DATABASE_URL;

// console.log('DB CHECK v2, DATABASE_URL set:', Boolean(url));
// if (!url) throw new Error('DATABASE_URL is missing');

// const pool = new Pool({ connectionString: url });
// // config.js

// pool
//   .query('SELECT current_database() AS database')
//   .then(result => console.log('PostgreSQL connected:', result.rows[0]))
//   .catch(error =>
//     console.error('Database connection failed:', error.code, error),
//   );

// export default pool;
import 'dotenv/config';
import pg from 'pg';

const { Pool } = pg;

if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is missing');

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

export default pool;
