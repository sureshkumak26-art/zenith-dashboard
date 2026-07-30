import { PAYMENT_STATUSES } from '../constants/paymentMethods.js';
import { env } from '../config/env.js';
import { Payment } from '../models/Payment.js';
import { Blacklist } from '../models/Blacklist.js';
import { adminButtons, adminEmbed } from './embedFactory.js';
import { createInvoice } from './invoiceService.js';
import { logAction } from './logger.js';

export async function notifyAdmins(client, payment) {
  const channel = env.adminChannelId ? await client.channels.fetch(env.adminChannelId).catch(() => null) : null;
  const user = await client.users.fetch(payment.discordUserId).catch(() => null);
  if (channel) await channel.send({ embeds: [adminEmbed(payment, user)], components: adminButtons(payment) });
}

export async function handlePaymentAction(interaction, action, payment) {
  const member = interaction.member;
  const adminOnly = ['verify', 'reject', 'refund', 'moreinfo', 'blacklist'];
  const isAdmin = member?.permissions?.has('Administrator') || env.adminRoleIds.some((id) => member?.roles?.cache?.has(id));
  if (adminOnly.includes(action) && !isAdmin) return interaction.reply({ content: '🔐 Admin permission required.', ephemeral: true });
  if (!adminOnly.includes(action) && interaction.user.id !== payment.discordUserId) return interaction.reply({ content: '🔐 This payment belongs to another user.', ephemeral: true });

  if (action === 'copy') return interaction.reply({ content: `📋 Merchant number: ${payment.merchantNumber}`, ephemeral: true });
  if (action === 'support') return interaction.reply({ content: env.supportChannelId ? `📞 Please contact <#${env.supportChannelId}>.` : '📞 Please contact server support.', ephemeral: true });
  if (action === 'paid') { payment.status = PAYMENT_STATUSES.UNDER_REVIEW; await payment.save(); await notifyAdmins(interaction.client, payment); await logAction(interaction.client, payment, 'Payment Created', { by: interaction.user.id, note: 'Customer clicked paid' }); return interaction.reply({ content: '✅ Thanks! Admins have been notified to verify your payment.', ephemeral: true }); }
  if (action === 'screenshot') return interaction.reply({ content: '📤 Upload your screenshot in this channel as an attachment, then admins can review it.', ephemeral: true });
  if (action === 'trxid') return interaction.reply({ content: '🔢 Submit your TrxID by sending: `trxid YOUR_TRANSACTION_ID` in this channel.', ephemeral: true });
  if (action === 'regen') return interaction.reply({ content: '🔄 Use `/qr` again if you need a fresh QR. Old unpaid duplicate sessions will expire automatically.', ephemeral: true });
  if (action === 'cancel') { payment.status = PAYMENT_STATUSES.CANCELLED; await payment.save(); await logAction(interaction.client, payment, 'Cancelled', { by: interaction.user.id }); return interaction.update({ content: '❌ Payment cancelled.', embeds: [], components: [] }); }
  if (action === 'verify') { payment.status = PAYMENT_STATUSES.VERIFIED; await createInvoice(payment); await payment.save(); await logAction(interaction.client, payment, 'Verified', { by: interaction.user.id }); await logAction(interaction.client, payment, 'Invoice Generated', { by: interaction.user.id }); await grantRole(interaction, payment); return interaction.reply({ content: `✅ Verified ${payment.orderId}.`, ephemeral: true }); }
  if (action === 'reject') { payment.status = PAYMENT_STATUSES.REJECTED; await payment.save(); await logAction(interaction.client, payment, 'Rejected', { by: interaction.user.id }); return interaction.reply({ content: `❌ Rejected ${payment.orderId}.`, ephemeral: true }); }
  if (action === 'refund') { payment.status = PAYMENT_STATUSES.REFUNDED; await payment.save(); await logAction(interaction.client, payment, 'Refunded', { by: interaction.user.id }); return interaction.reply({ content: `💸 Marked ${payment.orderId} as refunded.`, ephemeral: true }); }
  if (action === 'moreinfo') { payment.status = PAYMENT_STATUSES.MORE_INFO; await payment.save(); await logAction(interaction.client, payment, 'Rejected', { by: interaction.user.id, note: 'More info requested' }); return interaction.reply({ content: `⚠ Requested more info for ${payment.orderId}.`, ephemeral: true }); }
  if (action === 'blacklist') { await Blacklist.updateOne({ userId: payment.discordUserId }, { $set: { reason: `Payment ${payment.orderId}`, by: interaction.user.id } }, { upsert: true }); await logAction(interaction.client, payment, 'Rejected', { by: interaction.user.id, note: 'User blacklisted' }); return interaction.reply({ content: '🚫 User blacklisted.', ephemeral: true }); }
}

async function grantRole(interaction, payment) {
  if (!env.customerRoleId || !interaction.guild) return;
  const member = await interaction.guild.members.fetch(payment.discordUserId).catch(() => null);
  if (member) { await member.roles.add(env.customerRoleId).catch(() => null); await logAction(interaction.client, payment, 'Role Given', { by: interaction.user.id }); }
}

export function startExpiryWorker(client) {
  setInterval(async () => {
    const expired = await Payment.find({ status: PAYMENT_STATUSES.PENDING, expiresAt: { $lte: new Date() } }).limit(25);
    for (const payment of expired) {
      payment.status = PAYMENT_STATUSES.EXPIRED; await payment.save(); await logAction(client, payment, 'QR Expired', { by: 'system' });
      const channel = await client.channels.fetch(payment.channelId).catch(() => null);
      const message = channel ? await channel.messages.fetch(payment.messageId).catch(() => null) : null;
      if (message) await message.delete().catch(() => null);
      const user = await client.users.fetch(payment.discordUserId).catch(() => null);
      await user?.send(`⏳ Payment ${payment.orderId} expired and the QR was deleted.`).catch(() => null);
    }
  }, 60_000);
}
