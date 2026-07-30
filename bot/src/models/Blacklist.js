import mongoose from 'mongoose';
const blacklistSchema = new mongoose.Schema({ userId: { type: String, required: true, unique: true }, reason: String, by: String }, { timestamps: true });
export const Blacklist = mongoose.model('Blacklist', blacklistSchema);
