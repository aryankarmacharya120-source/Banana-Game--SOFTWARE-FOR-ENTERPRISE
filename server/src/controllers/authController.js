import bcrypt from 'bcryptjs';
import User, { USERNAME_COLLATION } from '../models/User.js';
import { clearAuthCookie, setAuthCookie, signToken } from '../middleware/auth.js';
import { hasCredentialShape, validateRegistration } from '../auth/validators.js';

const BCRYPT_ROUNDS = 10;
// When the username does not exist we still run one bcrypt comparison against this hash, so the
// response time does not reveal which usernames are registered.
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', BCRYPT_ROUNDS);

const publicUser = (u) => ({
  id: u._id,
  username: u.username,
  avatarSeed: u.avatarSeed,
  bestScore: u.bestScore,
  bestStreak: u.bestStreak,
  gamesPlayed: u.gamesPlayed,
  totalCorrect: u.totalCorrect,
  totalAnswered: u.totalAnswered,
});

export async function register(req, res, next) {
  try {
    const error = validateRegistration(req.body);
    if (error) return res.status(400).json({ message: error });
    const { username, password } = req.body;

    if (await User.exists({ username }).collation(USERNAME_COLLATION)) {
      return res.status(409).json({ message: 'Username already taken' });
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    const user = await User.create({ username, passwordHash, avatarSeed: username });
    setAuthCookie(res, signToken(user._id.toString()));
    res.status(201).json({ user: publicUser(user) });
  } catch (err) {
    // Two sign-ups for the same name at the same moment: the unique index rejects the loser.
    if (err?.code === 11000) return res.status(409).json({ message: 'Username already taken' });
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    if (!hasCredentialShape(req.body)) return res.status(400).json({ message: 'Username and password required' });
    const { username, password } = req.body;

    const user = await User.findOne({ username }).collation(USERNAME_COLLATION).select('+passwordHash');
    const matches = await bcrypt.compare(password, user ? user.passwordHash : DUMMY_HASH);
    if (!user || !matches) return res.status(401).json({ message: 'Invalid username or password' });

    setAuthCookie(res, signToken(user._id.toString()));
    res.json({ user: publicUser(user) });
  } catch (err) {
    next(err);
  }
}

export function logout(req, res) {
  clearAuthCookie(res);
  res.json({ ok: true });
}

export async function me(req, res, next) {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(401).json({ message: 'Not authenticated' });
    res.json({ user: publicUser(user) });
  } catch (err) {
    next(err);
  }
}
