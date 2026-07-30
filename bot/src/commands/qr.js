import { SlashCommandBuilder } from 'discord.js';
import { env } from '../config/env.js';
import { PAYMENT_METHODS, PAYMENT_STATUSES } from '../constants/paymentMethods.js';
import { Payment } from '../models/Payment.js';
import { Blacklist } from '../models/Blacklist.js';
import { createQrAttachment } from '../services/qrService.js';
import { paymentButtons, paymentEmbed } from '../services/embedFactory.js';
import { encryptedPaymentToken, generateOrderId, generatePaymentId, validateAmount } from '../utils/security.js';
import { withRetry } from '../utils/retry.js';
import { logAction } from '../services/logger.js';

const cooldowns = new Map();

export const data = new SlashCommandBuilder().setName('qr').setDescription('Create a secure Bangladesh mobile payment QR session')
  .addNumberOption((o) => o.setName('amount').setDescription('Amount in BDT').setRequired(true).setMinValue(1).setMaxValue(1000000))
  .addStringOption((o) => o.setName('customer_name').setDescription('Customer full name').setRequired(true).setMaxLength(80))
  .addStringOption((o) => o.setName('payment_method').setDescription('Mobile payment method').setRequired(true).addChoices(...PAYMENT_METHODS.map((m) => ({ name: m, value: m }))))
  .addStringOption((o) => o.setName('email').setDescription('Customer email').setRequired(false))
  .addStringOption((o) => o.setName('phone').setDescription('Customer phone').setRequired(false))
  .addStringOption((o) => o.setName('note').setDescription('Payment note').setRequired(false).setMaxLength(500))
  .addStringOption((o) => o.setName('plan_name').setDescription('Plan name').setRequired(false).setMaxLength(80))
  .addIntegerOption((o) => o.setName('expiry_time').setDescription('Expiry time in minutes').setRequired(false).setMinValue(2).setMaxValue(1440));

export async function execute(interaction) {
  const now = Date.now();
  const userCooldown = cooldowns.get(interaction.user.id) || 0;
  if (userCooldown > now) return interaction.reply({ content: `⏳ Please wait ${Math.ceil((userCooldown - now) / 1000)}s before creating another payment.`, ephemeral: true });
  if (await Blacklist.exists({ userId: interaction.user.id })) return interaction.reply({ content: '🚫 You are blocked from creating payment sessions.', ephemeral: true });

  const amount = interaction.options.getNumber('amount');
  const amountError = validateAmount(amount);
  if (amountError) return interaction.reply({ content: `❌ ${amountError}`, ephemeral: true });

  const active = await Payment.countDocuments({ discordUserId: interaction.user.id, status: PAYMENT_STATUSES.PENDING });
  if (active >= env.maxActivePaymentsPerUser) return interaction.reply({ content: '⚠️ You already have too many active payment sessions.', ephemeral: true });

  await interaction.deferReply({ ephemeral: false });
  const paymentMethod = interaction.options.getString('payment_method');
  const created = new Date();
  const expiresAt = new Date(created.getTime() + (interaction.options.getInteger('expiry_time') || env.defaultExpiryMinutes) * 60_000);
  const orderId = generateOrderId();
  const paymentId = generatePaymentId();
  const seed = { user: interaction.user.id, amount, method: paymentMethod, created: created.toISOString(), orderId, paymentId };
  const payment = new Payment({
    orderId, paymentId, guildId: interaction.guildId, channelId: interaction.channelId,
    discordUserId: interaction.user.id, discordTag: interaction.user.tag, customerName: interaction.options.getString('customer_name'),
    email: interaction.options.getString('email'), phone: interaction.options.getString('phone'), note: interaction.options.getString('note') || 'No note provided', planName: interaction.options.getString('plan_name') || 'Custom Payment',
    amount, paymentMethod, merchantName: env.merchantName, merchantNumber: env.merchants[paymentMethod], encryptedToken: encryptedPaymentToken(seed), expiresAt,
    qrPayload: JSON.stringify({ merchantName: env.merchantName, merchantNumber: env.merchants[paymentMethod], amount, currency: 'BDT', customerName: interaction.options.getString('customer_name'), orderId, paymentMethod, paymentNote: interaction.options.getString('note') || 'No note provided', timestamp: created.toISOString(), encryptedPaymentToken: encryptedPaymentToken(seed) }),
  });
  await withRetry(() => payment.save());
  await logAction(interaction.client, payment, 'Payment Created', { by: interaction.user.id });
  await logAction(interaction.client, payment, 'QR Generated', { by: interaction.user.id });
  const attachment = await createQrAttachment(payment);
  const secondsLeft = Math.max(0, Math.floor((payment.expiresAt - Date.now()) / 1000));
  const message = await interaction.editReply({ embeds: [paymentEmbed(payment, secondsLeft)], components: paymentButtons(payment), files: [attachment] });
  payment.messageId = message.id;
  await payment.save();
  cooldowns.set(interaction.user.id, now + env.cooldownSeconds * 1000);
  await interaction.user.send(`✅ Your payment session ${payment.orderId} for ${amount} BDT was created. It expires <t:${Math.floor(expiresAt.getTime()/1000)}:R>.`).catch(() => null);
}
