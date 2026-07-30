import QRCode from 'qrcode';
import { AttachmentBuilder } from 'discord.js';

export async function createQrAttachment(payment) {
  const buffer = await QRCode.toBuffer(payment.qrPayload, { errorCorrectionLevel: 'H', margin: 2, width: 900, color: { dark: '#111827', light: '#ffffff' } });
  return new AttachmentBuilder(buffer, { name: `qr-${payment.orderId}.png` });
}
