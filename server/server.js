import './dashboard.js';
import express from 'express';
import session from 'express-session';
import connectPgSimple from 'connect-pg-simple';
import cors from 'cors';
import dotenv from 'dotenv';

import pool from './config/db.js'; //Set up db.js to stop error
import authRouter from './routes/auth.js';
import employeeRouter from './routes/employeeRoute.js';
import { adminAuth } from './middleware/adminAuth.js';

dotenv.config();

const app = express();
const PgSession = connectPgSimple(session);

app.use(
  cors({
    origin: 'http://localhost:5173',
    credentials: true,
  }),
);

app.use(express.json());

app.use(
  session({
    store: new PgSession({
      pool,
      tableName: 'user_sessions',
      createTableIfMissing: true,
    }),

    name: 'sid',
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,

    cookie: {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      maxAge: 1000 * 60 * 60 * 24,
    },
  }),
);

app.use('/api/auth', authRouter);
app.use('/api/employee', adminAuth, employeeRouter);

app.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`);
});
