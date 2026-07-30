import mongoose from 'mongoose';
import { PAYMENT_METHODS, PAYMENT_STATUSES } from '../constants/paymentMethods.js';

const actionSchema = new mongoose.Schema({ event: { type: String, required: true }, by: String, metadata: mongoose.Schema.Types.Mixed, at: { type: Date, default: Date.now } }, { _id: false });

const paymentSchema = new mongoose.Schema({
  orderId: { type: String, required: true, unique: true, index: true },
  paymentId: { type: String, required: true, unique: true, index: true },
  guildId: { type: String, required: true, index: true },
  channelId: String,
  messageId: String,
  discordUserId: { type: String, required: true, index: true },
  discordTag: String,
  customerName: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, trim: true, maxlength: 120 },
  phone: { type: String, trim: true, maxlength: 25 },
  note: { type: String, trim: true, maxlength: 500, default: 'No note provided' },
  planName: { type: String, trim: true, maxlength: 80, default: 'Custom Payment' },
  amount: { type: Number, required: true, min: 1, max: 1000000 },
  currency: { type: String, default: 'BDT' },
  paymentMethod: { type: String, enum: PAYMENT_METHODS, required: true },
  merchantName: { type: String, required: true },
  merchantNumber: { type: String, required: true },
  encryptedToken: { type: String, required: true },
  qrPayload: { type: String, required: true },
  trxId: { type: String, trim: true, sparse: true, unique: true },
  screenshotUrl: String,
  invoicePath: String,
  referralCode: String,
  couponCode: String,
  giftCode: String,
  status: { type: String, enum: Object.values(PAYMENT_STATUSES), default: PAYMENT_STATUSES.PENDING, index: true },
  expiresAt: { type: Date, required: true, index: true },
  duplicateOf: String,
  actions: [actionSchema],
}, { timestamps: true });

paymentSchema.index({ discordUserId: 1, status: 1 });
paymentSchema.index({ createdAt: -1 });

export const Payment = mongoose.model('Payment', paymentSchema);
