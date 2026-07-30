import { EmbedBuilder } from 'discord.js';
import { env } from '../config/env.js';

export async function logAction(client, payment, event, metadata = {}) {
  payment.actions.push({ event, by: metadata.by, metadata });
  await payment.save();
  const channelId = env.auditChannelId || env.adminChannelId;
  const channel = channelId ? await client.channels.fetch(channelId).catch(() => null) : null;
  if (channel) {
    await channel.send({ embeds: [new EmbedBuilder().setColor(0x2dd4bf).setTitle(`📊 ${event}`).setDescription(`Payment ${payment.paymentId}`).addFields({ name: 'Order', value: payment.orderId, inline: true }, { name: 'Status', value: payment.status, inline: true }, { name: 'Amount', value: `${payment.amount} ${payment.currency}`, inline: true }).setTimestamp()] }).catch(() => null);
  }
}
