# Ultra Pro Bangladesh Payment Discord Bot

Production-ready Discord.js v14 payment workflow for Bangladesh mobile payments. The `/qr` command creates a secure MongoDB-backed payment session, generates a dynamic QR code, shows a polished Discord embed, notifies admins, records audit events, expires unpaid sessions, and supports verification, rejection, refund, blacklist, screenshot, and TrxID workflows.

## Features

- `/qr` slash command with required `amount`, `customer_name`, and `payment_method` options.
- Optional `email`, `phone`, `note`, `plan_name`, and `expiry_time` metadata.
- bKash, Nagad, Rocket, and Upay merchant routing.
- QR payload includes merchant name, merchant number, BDT amount, customer name, order ID, method, note, timestamp, and encrypted payment token.
- MongoDB payment validation, duplicate payment limits, duplicate TrxID detection, cooldowns, signed button IDs, and admin-only review actions.
- Customer buttons: paid confirmation, screenshot instructions, TrxID instructions, QR regeneration guidance, merchant number copy, support, and cancel.
- Admin embed and buttons: verify, reject, refund, request more info, and blacklist user.
- Automation: payment session creation, QR generation, auto-expiry, QR deletion, DMs, role assignment, invoices, audit logs, status updates, and retryable database writes.
- Extensible collections for coupons, gift codes, referral rewards, revenue dashboard statistics, and payment history.

## Setup

```bash
cd bot
npm install
npm run setup:env
npm run deploy:commands
npm start
```

For non-interactive servers or CI images, generate a safe starter file with:

```bash
npm run setup:env:ci
```

Then edit `.env` and paste your real Discord token, application ID, channel IDs, role IDs, MongoDB URI, and merchant numbers.

Required runtime services:

1. Node.js 20+
2. MongoDB 6+
3. Discord bot token with applications.commands and bot scopes
4. Message Content intent enabled if you want screenshot and `trxid ...` message capture

## Important configuration

- `ADMIN_CHANNEL_ID`: receives the admin payment review embed.
- `AUDIT_CHANNEL_ID`: receives action logs. Falls back to `ADMIN_CHANNEL_ID`.
- `CUSTOMER_ROLE_ID`: assigned after admin verification.
- `ADMIN_ROLE_IDS`: comma-separated reviewer role IDs in addition to Administrator permission.
- `PAYMENT_TOKEN_SECRET`: generated automatically by `npm run setup:env`; rotate it intentionally because changing it invalidates old signed payment buttons.

## Payment flow

1. Customer runs `/qr`.
2. Bot validates amount and anti-spam limits.
3. Bot creates secure order/payment IDs and a signed token.
4. Bot stores the MongoDB payment record using retry logic.
5. Bot renders the QR image and animated-style premium embed.
6. Customer scans QR and clicks **I've Paid**, uploads a screenshot, or sends `trxid YOUR_ID`.
7. Admin verifies, rejects, refunds, asks for more info, or blacklists the customer.
8. Verified payments generate an invoice and optionally grant the configured customer role.

## Production notes

This bot is intentionally modular: commands, embeds, security helpers, Mongo models, lifecycle workers, invoice generation, and QR generation are isolated for maintainability. Real mobile financial service APIs can be added beside the manual review flow without changing the slash-command contract.
