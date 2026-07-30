import { Client, Collection, GatewayIntentBits, Partials } from 'discord.js';
import { assertRuntimeEnv, env } from './config/env.js';
import { connectMongo } from './database/connect.js';
import * as qrCommand from './commands/qr.js';
import { Payment } from './models/Payment.js';
import { PAYMENT_STATUSES } from './constants/paymentMethods.js';
import { parseSecureCustomId } from './utils/security.js';
import { handlePaymentAction, startExpiryWorker } from './services/paymentLifecycle.js';
import { logAction } from './services/logger.js';

assertRuntimeEnv();
await connectMongo(env.mongoUri);

const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.DirectMessages, GatewayIntentBits.MessageContent], partials: [Partials.Channel] });
client.commands = new Collection([[qrCommand.data.name, qrCommand]]);

client.once('ready', () => { console.log(`Logged in as ${client.user.tag}`); startExpiryWorker(client); });

client.on('interactionCreate', async (interaction) => {
  try {
    if (interaction.isChatInputCommand()) {
      const command = client.commands.get(interaction.commandName);
      if (command) await command.execute(interaction);
      return;
    }
    if (interaction.isButton()) {
      const parsed = parseSecureCustomId(interaction.customId);
      if (!parsed) return interaction.reply({ content: '⚠️ Invalid or expired button signature.', ephemeral: true });
      const payment = await Payment.findOne({ paymentId: parsed.paymentId });
      if (!payment) return interaction.reply({ content: '⚠️ Payment session not found.', ephemeral: true });
      await handlePaymentAction(interaction, parsed.action, payment);
    }
  } catch (error) {
    console.error(error);
    const payload = { content: '❌ Payment bot error. Please try again or contact support.', ephemeral: true };
    if (interaction.deferred || interaction.replied) await interaction.followUp(payload).catch(() => null); else await interaction.reply(payload).catch(() => null);
  }
});

client.on('messageCreate', async (message) => {
  if (message.author.bot || !message.guildId) return;
  const payment = await Payment.findOne({ discordUserId: message.author.id, guildId: message.guildId, status: { $in: [PAYMENT_STATUSES.PENDING, PAYMENT_STATUSES.UNDER_REVIEW, PAYMENT_STATUSES.MORE_INFO] } }).sort({ createdAt: -1 });
  if (!payment) return;
  const attachment = message.attachments.first();
  if (attachment?.contentType?.startsWith('image/')) {
    payment.screenshotUrl = attachment.url; payment.status = PAYMENT_STATUSES.UNDER_REVIEW; await payment.save(); await logAction(client, payment, 'Screenshot Uploaded', { by: message.author.id });
    await message.reply('📤 Screenshot received and attached to your active payment.');
  }
  const match = message.content.match(/^trxid\s+([a-z0-9-_.]{4,80})$/i);
  if (match) {
    const trxId = match[1].toUpperCase();
    const duplicate = await Payment.findOne({ trxId, paymentId: { $ne: payment.paymentId } });
    if (duplicate) { payment.duplicateOf = duplicate.paymentId; await payment.save(); return message.reply('⚠️ Duplicate TrxID detected. Admin review is required.'); }
    payment.trxId = trxId; payment.status = PAYMENT_STATUSES.UNDER_REVIEW; await payment.save(); await logAction(client, payment, 'TrxID Submitted', { by: message.author.id });
    await message.reply('🔢 TrxID submitted. Admins can now verify your payment.');
  }
});

client.login(env.discordToken);
