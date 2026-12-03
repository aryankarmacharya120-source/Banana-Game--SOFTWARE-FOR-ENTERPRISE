import dotenv from 'dotenv';

dotenv.config();

const isProd = process.env.NODE_ENV === 'production';

// A guessable signing secret would let anyone forge a login cookie, so production refuses to
// start without a real one. In development a fixed fallback keeps `npm run dev` friction-free.
const jwtSecret = process.env.JWT_SECRET || (isProd ? '' : 'dev-only-secret-change-me');
if (isProd && jwtSecret.length < 32) {
  throw new Error('JWT_SECRET must be set to a random string of at least 32 characters in production');
}

export const env = {
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/banana-arena',
  jwtSecret,
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  bananaApiUrl: process.env.BANANA_API_URL || 'https://marcconrad.com/uob/banana/api.php?out=json&base64=no',
  isProd,
};
