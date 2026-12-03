import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 16,
      match: /^[a-zA-Z0-9_]+$/,
    },
    passwordHash: { type: String, required: true, select: false },
    avatarSeed: { type: String, required: true },
    // Game statistics (updated by the listeners in src/events/gameListeners.js)
    bestScore: { type: Number, default: 0 },
    bestStreak: { type: Number, default: 0 },
    gamesPlayed: { type: Number, default: 0 },
    totalCorrect: { type: Number, default: 0 },
    totalAnswered: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Case-insensitive collation: "Bob" and "bob" are the same account, and the database itself (not
// just a check-then-insert in the controller) guarantees it, so two simultaneous sign-ups cannot
// both succeed.
export const USERNAME_COLLATION = { locale: 'en', strength: 2 };
userSchema.index({ username: 1 }, { unique: true, name: 'username_ci_unique', collation: USERNAME_COLLATION });

// Backs the leaderboard query (sort by best score, then total correct).
userSchema.index({ bestScore: -1, totalCorrect: -1 });

export default mongoose.model('User', userSchema);
