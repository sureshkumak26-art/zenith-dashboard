import fs from 'node:fs/promises';
import path from 'node:path';
import PDFDocument from 'pdfkit';

export async function createInvoice(payment) {
  const dir = path.resolve('bot/invoices');
  await fs.mkdir(dir, { recursive: true });
  const file = path.join(dir, `${payment.orderId}.pdf`);
  const doc = new PDFDocument({ margin: 48 });
  const stream = (await import('node:fs')).createWriteStream(file);
  doc.pipe(stream);
  doc.fontSize(22).text('Bangladesh Payment Invoice').moveDown();
  doc.fontSize(12).text(`Order ID: ${payment.orderId}`).text(`Payment ID: ${payment.paymentId}`).text(`Customer: ${payment.customerName}`).text(`Amount: ${payment.amount} ${payment.currency}`).text(`Method: ${payment.paymentMethod}`).text(`Status: ${payment.status}`).text(`Created: ${payment.createdAt.toISOString()}`);
  doc.end();
  await new Promise((resolve) => stream.on('finish', resolve));
  payment.invoicePath = file;
  await payment.save();
  return file;
}
