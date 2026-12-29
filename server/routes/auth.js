import dotenv from 'dotenv';
import { Router } from 'express';
import bcrypt from 'bcryptjs';

dotenv.config();

const router = Router();

router.post('/login', async (req, res, next) => {
  const { email, password } = req.body ?? {};

  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  const passwordOk = await bcrypt.compare(
    password,
    process.env.ADMIN_PASSWORD_HASH,
  );
  // console.log({
  //   emailMatches:
  //     email.trim().toLowerCase() ===
  //     process.env.ADMIN_EMAIL?.trim().toLowerCase(),
  //   passwordOk,
  //   hashLength: process.env.ADMIN_PASSWORD_HASH?.length,
  // });
  if (
    email.trim().toLowerCase() !== process.env.ADMIN_EMAIL.toLowerCase() ||
    !passwordOk
  ) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }

  // new session ID on login prevents session fixation
  req.session.regenerate(error => {
    if (error) return next(error);
    req.session.isAdmin = true;
    res.json({ message: 'Logged in' });
  });
});

router.get('/me', (req, res) => {
  if (!req.session.isAdmin) {
    return res.status(401).json({ message: 'Not logged in' });
  }
  res.json({ isAdmin: true });
});

router.post('/logout', (req, res, next) => {
  req.session.destroy(error => {
    if (error) return next(error);
    res.clearCookie('connect.sid');
    res.json({ message: 'Logged out' });
  });
});

export default router;
