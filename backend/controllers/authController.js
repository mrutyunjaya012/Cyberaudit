import { createHash, randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import RefreshToken from '../models/RefreshToken.js';

const ACCESS_TOKEN_TTL = '15m';
const REFRESH_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const REFRESH_COOKIE = 'refreshToken';
const BCRYPT_ROUNDS = 12;

const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email
});

const hashRefreshToken = (token) => createHash('sha256').update(token).digest('hex');

const setRefreshCookie = (res, token) => {
  res.cookie(REFRESH_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/api/auth',
    maxAge: REFRESH_TOKEN_TTL_MS
  });
};

const clearRefreshCookie = (res) => {
  res.clearCookie(REFRESH_COOKIE, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/api/auth'
  });
};

const issueSession = async (user, res) => {
  const accessToken = jwt.sign(
    { sub: user._id.toString() },
    process.env.JWT_ACCESS_SECRET,
    { algorithm: 'HS256', expiresIn: ACCESS_TOKEN_TTL }
  );
  const refreshToken = randomBytes(48).toString('base64url');
  const expiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL_MS);

  await RefreshToken.create({
    user: user._id,
    tokenHash: hashRefreshToken(refreshToken),
    expiresAt
  });
  setRefreshCookie(res, refreshToken);

  return { accessToken, user: publicUser(user) };
};

export const getSetupStatus = async (req, res, next) => {
  try {
    const setupRequired = !(await User.exists({}));
    return res.json({ setupRequired: Boolean(setupRequired) });
  } catch (error) {
    return next(error);
  }
};

export const registerFirstUser = async (req, res, next) => {
  const { name, email, password } = req.body || {};

  if (typeof name !== 'string' || !name.trim() || name.trim().length > 100) {
    return res.status(400).json({ message: 'Enter a name of 1 to 100 characters.' });
  }
  if (
    typeof email !== 'string' ||
    email.trim().length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  ) {
    return res.status(400).json({ message: 'Enter a valid email address.' });
  }
  if (typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
    return res.status(400).json({ message: 'Password must be at least 8 characters and no more than 72 bytes.' });
  }

  try {
    await User.init();
    if (await User.exists({})) {
      return res.status(403).json({ message: 'Initial account setup is already complete.' });
    }

    const user = await User.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password: await bcrypt.hash(password, BCRYPT_ROUNDS),
      isBootstrapAccount: true
    });
    return res.status(201).json(await issueSession(user, res));
  } catch (error) {
    if (error.code === 11000) {
      return res.status(403).json({ message: 'Initial account setup is already complete.' });
    }
    return next(error);
  }
};

export const login = async (req, res, next) => {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ message: 'Email and password are required.' });
  }

  try {
    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
    const passwordMatches = user && Buffer.byteLength(password, 'utf8') <= 72
      ? await bcrypt.compare(password, user.password)
      : false;

    if (!passwordMatches) {
      return res.status(401).json({ message: 'Email or password is incorrect.' });
    }

    return res.json(await issueSession(user, res));
  } catch (error) {
    return next(error);
  }
};

export const refresh = async (req, res, next) => {
  const token = req.cookies?.[REFRESH_COOKIE];
  if (!token) {
    return res.status(401).json({ message: 'Refresh token is missing or expired.' });
  }

  try {
    const tokenHash = hashRefreshToken(token);
    const storedToken = await RefreshToken.findOne({
      tokenHash,
      revokedAt: null,
      expiresAt: { $gt: new Date() }
    });
    if (!storedToken) {
      clearRefreshCookie(res);
      return res.status(401).json({ message: 'Refresh token is missing or expired.' });
    }

    const user = await User.findById(storedToken.user);
    if (!user) {
      await RefreshToken.updateOne({ _id: storedToken._id }, { $set: { revokedAt: new Date() } });
      clearRefreshCookie(res);
      return res.status(401).json({ message: 'Refresh token is missing or expired.' });
    }

    const rotated = await RefreshToken.findOneAndUpdate(
      { _id: storedToken._id, revokedAt: null, expiresAt: { $gt: new Date() } },
      { $set: { revokedAt: new Date() } }
    );
    if (!rotated) {
      clearRefreshCookie(res);
      return res.status(401).json({ message: 'Refresh token is missing or expired.' });
    }

    await RefreshToken.deleteOne({ _id: storedToken._id });
    return res.json(await issueSession(user, res));
  } catch (error) {
    return next(error);
  }
};

export const logout = async (req, res, next) => {
  try {
    const token = req.cookies?.[REFRESH_COOKIE];
    if (token) {
      await RefreshToken.deleteOne({ tokenHash: hashRefreshToken(token) });
    }
    clearRefreshCookie(res);
    return res.status(204).end();
  } catch (error) {
    return next(error);
  }
};
