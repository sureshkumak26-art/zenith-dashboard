import React, { useMemo, useState } from 'react';
import './App.css';

const initialBots = [
  { id: 'onyx-01', name: 'Onyx Guard', status: 'Online', prefix: '/', commands: 'moderate, ticket, verify', token: '••••••••••••A91f', logs: ['Shard 0 ready', 'Ticket sync complete'] },
  { id: 'onyx-02', name: 'Onyx Sales', status: 'Maintenance', prefix: '!', commands: 'order, invoice, renew', token: '••••••••••••K42b', logs: ['Payment webhook listening', 'UPI reconciliation queued'] },
];

const initialPlans = [
  { id: 'starter', name: 'Bot Starter', price: 299, ram: '512 MB', cpu: '0.5 vCPU', storage: '5 GB NVMe', bandwidth: '1 TB', stock: 42, discount: '10%', popular: false, order: 1, features: 'Auto restart, logs, Discord webhook' },
  { id: 'pro', name: 'Bot Pro', price: 799, ram: '2 GB', cpu: '2 vCPU', storage: '25 GB NVMe', bandwidth: '5 TB', stock: 18, discount: '20%', popular: true, order: 2, features: 'Priority CPU, daily backups, custom domain' },
  { id: 'scale', name: 'Bot Scale', price: 1499, ram: '4 GB', cpu: '4 vCPU', storage: '60 GB NVMe', bandwidth: '10 TB', stock: 8, discount: '30%', popular: false, order: 3, features: 'Dedicated node, snapshots, SLA support' },
];

const databaseTables = ['Users', 'Bots', 'BotTokens', 'Plans', 'Orders', 'Payments', 'Servers', 'Settings', 'Logs', 'Tickets'];
const integrations = ['Order created webhook', 'Payment verified webhook', 'Ticket notifications', 'New customer notifications', 'Bot deployment notifications'];
const paymentFeatures = ['UPI QR', 'Manual verification', 'Auto payment webhook', 'Discord payment notifications'];
const customerActions = ['Buy bot plans', 'Instant deployment', 'View orders', 'Renew plans', 'Cancel plans', 'Invoice download'];
const stack = ['React + Tailwind UI layer', 'Node.js + Express APIs', 'MongoDB collections', 'Discord.js v14 workers', 'JWT authentication', 'Socket.IO realtime events'];

function maskToken(token) {
  if (!token) return 'No token saved';
  return `encrypted:${'•'.repeat(12)}${token.slice(-4)}`;
}

function CloudScene() {
  return (
    <div className="cloud-scene" aria-label="Animated Onyx Cloud infrastructure visual">
      <div className="orb orb-one" /><div className="orb orb-two" />
      <div className="cloud-core">
        <div className="cloud-lobe lobe-a" /><div className="cloud-lobe lobe-b" /><div className="cloud-lobe lobe-c" />
        <div className="server-rack">
          {[0, 1, 2].map((rack) => <div className="server-blade" key={rack}><span /><span /><i /></div>)}
        </div>
        <div className="data-stream stream-a" /><div className="data-stream stream-b" /><div className="data-stream stream-c" />
      </div>
      {[...Array(10)].map((_, index) => <span className={`particle p-${index}`} key={index} />)}
      {[...Array(5)].map((_, index) => <span className={`cube c-${index}`} key={index} />)}
    </div>
  );
}

function Section({ eyebrow, title, children, className = '', id }) {
  return <section id={id} className={`section ${className}`}><p className="eyebrow">{eyebrow}</p><h2>{title}</h2>{children}</section>;
}

function BotManager({ bots, setBots }) {
  const [draft, setDraft] = useState({ name: '', prefix: '/', commands: '', description: '', avatar: '', token: '' });
  const [selectedId, setSelectedId] = useState(bots[0]?.id);
  const selected = bots.find((bot) => bot.id === selectedId) || bots[0];
  const oauthUrl = selected ? `https://discord.com/oauth2/authorize?client_id=${selected.id}&permissions=8&scope=bot%20applications.commands` : '#';

  const saveBot = (event) => {
    event.preventDefault();
    if (!draft.name.trim()) return;
    const bot = {
      id: `bot-${Date.now()}`,
      name: draft.name,
      status: 'Offline',
      prefix: draft.prefix || '/',
      commands: draft.commands || 'help, ping',
      description: draft.description || 'Managed Discord bot',
      avatar: draft.avatar,
      token: maskToken(draft.token),
      logs: ['Bot profile created', 'Encrypted token vault record created'],
    };
    setBots((current) => [bot, ...current]);
    setSelectedId(bot.id);
    setDraft({ name: '', prefix: '/', commands: '', description: '', avatar: '', token: '' });
  };

  const updateStatus = (id, status) => setBots((current) => current.map((bot) => bot.id === id ? { ...bot, status, logs: [`Status changed to ${status}`, ...bot.logs] } : bot));
  const deleteBot = (id) => setBots((current) => current.filter((bot) => bot.id !== id));
  const rotateToken = () => {
    if (!selected) return;
    setBots((current) => current.map((bot) => bot.id === selected.id ? { ...bot, token: maskToken(`updated-${Date.now()}`), logs: ['Token encrypted and bot restart queued', ...bot.logs] } : bot));
  };

  return (
    <div className="manager-grid">
      <form className="card form-card" onSubmit={saveBot}>
        <h3>Add Discord Bot</h3>
        <input placeholder="Bot name" value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} />
        <input placeholder="Prefix or slash namespace" value={draft.prefix} onChange={(event) => setDraft({ ...draft, prefix: event.target.value })} />
        <input placeholder="Commands" value={draft.commands} onChange={(event) => setDraft({ ...draft, commands: event.target.value })} />
        <input placeholder="Avatar URL" value={draft.avatar} onChange={(event) => setDraft({ ...draft, avatar: event.target.value })} />
        <textarea placeholder="Description" value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} />
        <input type="password" placeholder="Bot token encrypted on save" value={draft.token} onChange={(event) => setDraft({ ...draft, token: event.target.value })} />
        <button className="btn primary" type="submit">Create Bot</button>
      </form>
      <div className="card table-card">
        <div className="table-head"><h3>Bot Fleet</h3><span>{bots.length} managed bots</span></div>
        {bots.map((bot) => <article className="bot-row" key={bot.id} onClick={() => setSelectedId(bot.id)}><div><strong>{bot.name}</strong><small>{bot.prefix} · {bot.commands}</small></div><span className={`status ${bot.status.toLowerCase()}`}>{bot.status}</span><button onClick={(event) => { event.stopPropagation(); updateStatus(bot.id, bot.status === 'Online' ? 'Maintenance' : 'Online'); }}>Toggle</button><button onClick={(event) => { event.stopPropagation(); deleteBot(bot.id); }}>Delete</button></article>)}
      </div>
      {selected && <div className="card admin-control"><h3>Admin Controls: {selected.name}</h3><p>{selected.description || 'Update settings without editing code.'}</p><div className="token-vault"><span>Token vault</span><code>{selected.token}</code></div><div className="hero-actions"><button className="btn secondary" onClick={rotateToken}>Change Token + Restart</button><button className="btn ghost" onClick={() => updateStatus(selected.id, 'Offline')}>Disable Bot</button><a className="btn primary" href={oauthUrl}>Generate OAuth2 URL</a></div><div className="logs">{selected.logs.map((log) => <span key={log}>{log}</span>)}</div></div>}
    </div>
  );
}

function PlansManager({ plans, setPlans }) {
  const [planDraft, setPlanDraft] = useState({ name: '', price: '', ram: '', cpu: '', storage: '', bandwidth: '', stock: '', discount: '', features: '', popular: false });
  const totalStock = useMemo(() => plans.reduce((sum, plan) => sum + Number(plan.stock || 0), 0), [plans]);
  const savePlan = (event) => {
    event.preventDefault();
    if (!planDraft.name.trim()) return;
    setPlans((current) => [{ ...planDraft, id: `plan-${Date.now()}`, order: current.length + 1, price: Number(planDraft.price || 0), stock: Number(planDraft.stock || 0) }, ...current]);
    setPlanDraft({ name: '', price: '', ram: '', cpu: '', storage: '', bandwidth: '', stock: '', discount: '', features: '', popular: false });
  };
  const deletePlan = (id) => setPlans((current) => current.filter((plan) => plan.id !== id));

  return (
    <div className="manager-grid plans-manager">
      <form className="card form-card" onSubmit={savePlan}><h3>Create Hosting Plan</h3>{['name', 'price', 'ram', 'cpu', 'storage', 'bandwidth', 'stock', 'discount', 'features'].map((field) => <input key={field} placeholder={field.toUpperCase()} value={planDraft[field]} onChange={(event) => setPlanDraft({ ...planDraft, [field]: event.target.value })} />)}<label className="toggle"><input type="checkbox" checked={planDraft.popular} onChange={(event) => setPlanDraft({ ...planDraft, popular: event.target.checked })} /> Popular badge</label><button className="btn primary" type="submit">Publish Plan</button></form>
      <div className="card table-card"><div className="table-head"><h3>Plans Management</h3><span>{totalStock} stock available</span></div>{plans.map((plan) => <article className="plan-row" key={plan.id}><div><strong>{plan.name} {plan.popular && <em>Popular</em>}</strong><small>₹{plan.price}/mo · {plan.ram} · {plan.cpu} · {plan.storage}</small><small>{plan.bandwidth} · Stock {plan.stock} · Discount {plan.discount}</small></div><button>Edit</button><button onClick={() => deletePlan(plan.id)}>Delete</button></article>)}</div>
    </div>
  );
}

export default function App() {
  const [bots, setBots] = useState(initialBots);
  const [plans, setPlans] = useState(initialPlans);

  return (
    <main className="onyx-app">
      <div className="aurora" />
      <nav className="nav glass"><a className="brand" href="#top"><span>◆</span>Onyx Cloud</a><div className="nav-links"><a href="#bots">Bots</a><a href="#admin">Admin</a><a href="#plans">Plans</a><a href="#payments">Payments</a></div><a className="nav-cta" href="#admin">Open Console</a></nav>
      <header id="top" className="hero-shell"><div className="hero-copy"><p className="badge">Powering the Future of Cloud Infrastructure</p><h1>Premium Discord Bot Hosting & Cloud Automation</h1><p className="subtitle">Manage Discord bots, publish hosting plans, accept UPI payments, deploy instantly, and keep customers synced through Discord webhooks from one secure control plane.</p><div className="hero-actions"><a className="btn primary" href="#plans">Buy Bot Plan</a><a className="btn secondary" href="#bots">Manage Bots</a><a className="btn ghost" href="#admin">Admin Panel</a></div><div className="trust-row"><span>Encrypted token vault</span><span>Instant deployments</span><span>Socket.IO realtime</span></div></div><CloudScene /></header>
      <Section id="bots" eyebrow="Discord Bot Management" title="Create, configure, invite, and operate unlimited Discord bots"><BotManager bots={bots} setBots={setBots} /></Section>
      <Section id="admin" eyebrow="Admin Panel" title="Update bot tokens, view logs, and publish services without touching code"><div className="feature-grid">{['Change bot token', 'Save encrypted token in database', 'Restart after token update', 'Enable or disable bots', 'View live bot logs', 'Update settings from UI', 'Invite link generator', 'OAuth2 URL generator'].map((feature) => <div className="feature" key={feature}><span>✦</span>{feature}</div>)}</div></Section>
      <Section id="plans" eyebrow="Plans Management" title="Create, edit, discount, stock, and display hosting plans from the admin panel"><PlansManager plans={plans} setPlans={setPlans} /></Section>
      <Section eyebrow="Customer Panel" title="A buying experience for bot hosting customers"><div className="product-grid">{customerActions.map((action) => <article className="card product-card" key={action}><h3>{action}</h3><p>Customer-ready workflow connected to orders, renewals, cancellations, and downloadable invoices.</p><button>Launch →</button></article>)}</div></Section>
      <Section id="payments" eyebrow="Payment & Discord Notifications" title="UPI payments with verification, webhooks, and Discord alerts"><div className="dual-grid"><div className="card"><h3>Payment Rails</h3>{paymentFeatures.map((item) => <p className="check" key={item}>✓ {item}</p>)}</div><div className="card"><h3>Discord Integration</h3>{integrations.map((item) => <p className="check" key={item}>✓ {item}</p>)}</div></div></Section>
      <Section eyebrow="Database & Stack" title="Production architecture prepared for real hosting operations"><div className="dual-grid"><div className="card"><h3>MongoDB Collections</h3><div className="admin-grid">{databaseTables.map((table) => <span key={table}>{table}</span>)}</div></div><div className="card"><h3>Tech Stack</h3>{stack.map((item) => <p className="check" key={item}>✓ {item}</p>)}</div></div></Section>
      <footer id="contact" className="footer glass"><div><h2>Onyx Cloud</h2><p>Manage Discord bots from the website, change bot tokens securely, and create hosting plans directly from the admin panel.</p></div><div className="footer-links"><a>Hosting</a><a>Domains</a><a>Knowledge Base</a><a>Status Page</a><a>Privacy Policy</a><a>Terms</a><a>Discord</a><a>GitHub</a></div><p>Copyright © 2026 Onyx Cloud</p></footer>
    </main>
  );
}
