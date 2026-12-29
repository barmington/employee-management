import './dashboard.js';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import session from 'express-session';
import connectPgSimple from 'connect-pg-simple';
import cors from 'cors';
import dotenv from 'dotenv';
import pool from './config/db.js';
import authRouter from './routes/auth.js';
import employeeRouter from './routes/employeeRoute.js';
import { adminAuth } from './middleware/adminAuth.js';

dotenv.config();

const app = express();
const PgSession = connectPgSimple(session);

app.use(
  cors({
    origin: process.env.CLIENT_URL,
    origin: ['https://barmington.github.io', 'http://localhost:5173'],
    credentials: true,
  }),
);

//...............................................
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dist = path.join(__dirname, '../client/dist');

app.use(express.static(dist));

app.use((req, res, next) => {
  if (req.method !== 'GET' || req.path.startsWith('/api')) return next();
  res.sendFile(path.join(dist, 'index.html'));
});
//...............................................

app.use(express.json());

const isProduction = process.env.NODE_ENV === 'production';

app.set('trust proxy', 1);

app.use(
  session({
    store: new PgSession({
      pool,
      tableName: 'user_sessions',
      createTableIfMissing: true,
    }),

    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,

    cookie: {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? 'none' : 'lax',
      maxAge: 1000 * 60 * 60 * 24,
    },
  }),
);
app.use('/api/auth', authRouter);
app.use('/api/employee', adminAuth, employeeRouter);

app.listen(process.env.PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${process.env.PORT}`);
});
