/**
 * VIRTUAL IDENTITY - input validation for sign-up and log-in.
 *
 * Kept free of Express and Mongoose so it can be unit tested on its own.
 * The type check matters: express.json() happily parses `{"username": {"$ne": null}}`, and an
 * object that reaches a MongoDB query is interpreted as an operator (NoSQL injection). Requiring
 * plain strings stops that before any query is built.
 */
export const USERNAME_RE = /^[a-zA-Z0-9_]{3,16}$/;
export const MIN_PASSWORD_LENGTH = 8;
// bcrypt only uses the first 72 bytes of a password, so longer input is pointless (and slow to hash).
export const MAX_PASSWORD_LENGTH = 72;

/** True when both fields are strings. Used for log-in, which must not reveal the sign-up rules. */
export function hasCredentialShape(body) {
  return typeof body?.username === 'string' && typeof body?.password === 'string';
}

/** Returns an error message for an invalid sign-up body, or null when it is fine. */
export function validateRegistration(body) {
  if (!hasCredentialShape(body) || !body.username || !body.password) return 'Username and password required';
  if (!USERNAME_RE.test(body.username)) return 'Username must be 3-16 letters, numbers or _';
  if (body.password.length < MIN_PASSWORD_LENGTH) return `Password must be at least ${MIN_PASSWORD_LENGTH} characters`;
  if (Buffer.byteLength(body.password) > MAX_PASSWORD_LENGTH) return `Password must be at most ${MAX_PASSWORD_LENGTH} bytes`;
  return null;
}
