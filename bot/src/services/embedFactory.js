import { ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder } from 'discord.js';
import { secureCustomId } from '../utils/security.js';

export function paymentEmbed(payment, secondsLeft) {
  return new EmbedBuilder().setColor(0xe91e63).setTitle('💳 Bangladesh Payment').setDescription('✨ Secure QR payment session is live. Scan, pay, then confirm with proof.').addFields(
    { name: '👤 Customer', value: payment.customerName, inline: true }, { name: '💰 Amount', value: `${payment.amount} BDT`, inline: true }, { name: '💳 Payment Method', value: payment.paymentMethod, inline: true },
    { name: '🏪 Merchant Number', value: `\`${payment.merchantNumber}\``, inline: true }, { name: '📦 Plan', value: payment.planName, inline: true }, { name: '🆔 Order ID', value: `\`${payment.orderId}\``, inline: true },
    { name: '🔐 Payment ID', value: `\`${payment.paymentId}\``, inline: false }, { name: '📅 Created', value: `<t:${Math.floor(payment.createdAt.getTime()/1000)}:F>`, inline: true }, { name: '⏳ Expires', value: `<t:${Math.floor(payment.expiresAt.getTime()/1000)}:R> (${secondsLeft}s)`, inline: true },
    { name: '📝 Note', value: payment.note || 'No note provided', inline: false }, { name: '📱 Scan QR Code Below', value: 'Use your mobile banking app and keep your TrxID for verification.', inline: false })
    .setImage(`attachment://qr-${payment.orderId}.png`).setFooter({ text: 'Powered by Payment Bot' }).setTimestamp();
}

export function paymentButtons(payment) {
  const mk = (action, label, style, emoji) => new ButtonBuilder().setCustomId(secureCustomId(action, payment.paymentId)).setLabel(label).setEmoji(emoji).setStyle(style);
  return [
    new ActionRowBuilder().addComponents(mk('paid', "I've Paid", ButtonStyle.Success, '✅'), mk('screenshot', 'Upload Screenshot', ButtonStyle.Primary, '📤'), mk('trxid', 'Submit TrxID', ButtonStyle.Primary, '🔢'), mk('regen', 'Regenerate QR', ButtonStyle.Secondary, '🔄')),
    new ActionRowBuilder().addComponents(mk('copy', 'Copy Number', ButtonStyle.Secondary, '📋'), mk('support', 'Contact Support', ButtonStyle.Secondary, '📞'), mk('cancel', 'Cancel Payment', ButtonStyle.Danger, '❌')),
  ];
}

export function adminEmbed(payment, user) {
  return new EmbedBuilder().setColor(0xf59e0b).setTitle('👑 Admin Payment Review').addFields(
    { name: 'Customer Name', value: payment.customerName, inline: true }, { name: 'Discord User', value: `${payment.discordTag}`, inline: true }, { name: 'User ID', value: payment.discordUserId, inline: true },
    { name: 'Amount', value: String(payment.amount), inline: true }, { name: 'Currency', value: payment.currency, inline: true }, { name: 'Payment Method', value: payment.paymentMethod, inline: true },
    { name: 'Merchant Number', value: payment.merchantNumber, inline: true }, { name: 'Order ID', value: payment.orderId, inline: true }, { name: 'Payment ID', value: payment.paymentId, inline: true },
    { name: 'Transaction ID', value: payment.trxId || 'Not submitted', inline: true }, { name: 'Payment Screenshot', value: payment.screenshotUrl || 'Not uploaded', inline: true }, { name: 'Created Time', value: `<t:${Math.floor(payment.createdAt.getTime()/1000)}:F>`, inline: true },
    { name: 'User Account Age', value: user?.createdTimestamp ? `<t:${Math.floor(user.createdTimestamp/1000)}:R>` : 'Unknown', inline: true }, { name: 'Status', value: payment.status, inline: true }).setTimestamp();
}

export function adminButtons(payment) {
  const mk = (action, label, style, emoji) => new ButtonBuilder().setCustomId(secureCustomId(action, payment.paymentId)).setLabel(label).setEmoji(emoji).setStyle(style);
  return [new ActionRowBuilder().addComponents(mk('verify', 'Verify', ButtonStyle.Success, '✅'), mk('reject', 'Reject', ButtonStyle.Danger, '❌'), mk('refund', 'Refund', ButtonStyle.Secondary, '💸'), mk('moreinfo', 'Request More Info', ButtonStyle.Primary, '⚠️'), mk('blacklist', 'Blacklist User', ButtonStyle.Danger, '🚫'))];
}
