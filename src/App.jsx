import React from 'react';
import './App.css';

const products = [
  ['VPS Hosting', 'Linux, Windows, Ryzen, Dedicated CPU, GPU, and NVMe instances with snapshots and console access.'],
  ['Web Hosting', 'Shared, Premium, Business, WordPress, and Reseller plans tuned for fast storefronts and apps.'],
  ['Discord Bot Hosting', 'Node.js, Python, Java, Go, and Docker runtimes with always-online auto restart.'],
  ['Game Hosting', 'Minecraft, FiveM, Rust, Palworld, CS2, ARK, Terraria, and Valheim servers.'],
];

const features = [
  'Enterprise DDoS protection', 'Instant deployment workflow', 'Cloudflare R2 storage', 'UPI & wallet billing',
  'Google and Discord OAuth2', '2FA and audit logs', 'REST and webhook APIs', '24/7 priority support',
];

const dashboard = ['Overview', 'Services', 'Orders', 'Invoices', 'Wallet', 'Billing', 'Domains', 'VPS', 'Game Servers', 'Bot Hosting', 'Support Tickets', 'API Keys', 'Security'];
const admin = ['Customers', 'Payments', 'Plans', 'Coupons', 'Tickets', 'Staff Roles', 'Analytics', 'Logs', 'Settings', 'API'];
const controls = ['Power On', 'Power Off', 'Restart', 'Reinstall', 'ISO Mount', 'Snapshots', 'Backups', 'Firewall', 'Reverse DNS', 'Console'];

function CloudScene() {
  return (
    <div className="cloud-scene" aria-label="Animated cloud infrastructure visual">
      <div className="orb orb-one" />
      <div className="orb orb-two" />
      <div className="cloud-core">
        <div className="cloud-lobe lobe-a" />
        <div className="cloud-lobe lobe-b" />
        <div className="cloud-lobe lobe-c" />
        <div className="server-rack">
          {[0, 1, 2].map((rack) => (
            <div className="server-blade" key={rack}>
              <span />
              <span />
              <i />
            </div>
          ))}
        </div>
        <div className="data-stream stream-a" />
        <div className="data-stream stream-b" />
        <div className="data-stream stream-c" />
      </div>
      {[...Array(10)].map((_, index) => <span className={`particle p-${index}`} key={index} />)}
      {[...Array(5)].map((_, index) => <span className={`cube c-${index}`} key={index} />)}
    </div>
  );
}

function Section({ eyebrow, title, children, className = '' }) {
  return (
    <section className={`section ${className}`}>
      <p className="eyebrow">{eyebrow}</p>
      <h2>{title}</h2>
      {children}
    </section>
  );
}

export default function App() {
  return (
    <main className="onyx-app">
      <div className="aurora" />
      <nav className="nav glass">
        <a className="brand" href="#top"><span>◆</span>Onyx Cloud</a>
        <div className="nav-links">
          <a href="#plans">Plans</a><a href="#dashboard">Dashboard</a><a href="#security">Security</a><a href="#contact">Contact</a>
        </div>
        <a className="nav-cta" href="#plans">Deploy Now</a>
      </nav>

      <header id="top" className="hero-shell">
        <div className="hero-copy">
          <p className="badge">Powering the Future of Cloud Infrastructure</p>
          <h1>Premium Cloud Hosting For Everyone</h1>
          <p className="subtitle">High Performance VPS • Web Hosting • Discord Bot Hosting • Domains • Enterprise DDoS Protection</p>
          <div className="hero-actions"><a className="btn primary" href="#plans">Get Started</a><a className="btn secondary" href="#plans">View Plans</a><a className="btn ghost" href="#dashboard">Deploy Now</a></div>
          <div className="trust-row"><span>99.99% uptime</span><span>NVMe everywhere</span><span>Global CDN edge</span></div>
        </div>
        <CloudScene />
      </header>

      <Section eyebrow="Platform" title="Every hosting product, one futuristic control plane">
        <div className="product-grid">{products.map(([name, copy]) => <article className="card product-card" key={name}><h3>{name}</h3><p>{copy}</p><button>Configure →</button></article>)}</div>
      </Section>

      <Section eyebrow="Plans" title="Transparent pricing built for builders" className="pricing" id="plans">
        <div id="plans" className="pricing-grid">
          {['Starter', 'Scale', 'Enterprise'].map((plan, index) => <article className="card price-card" key={plan}><p>{plan}</p><h3>{index === 0 ? '₹299' : index === 1 ? '₹999' : 'Custom'}<span>/mo</span></h3><ul><li>Instant provisioning</li><li>Automated invoices</li><li>Discord + email alerts</li><li>{index === 2 ? 'Dedicated account team' : 'DDoS protection included'}</li></ul><button className="btn primary">Choose {plan}</button></article>)}
        </div>
      </Section>

      <Section eyebrow="Operations" title="Customer dashboard, VPS controls, billing, and admin automation" className="ops" id="dashboard">
        <div className="console glass">
          <div className="console-sidebar"><b>Onyx OS</b>{dashboard.map(item => <span key={item}>{item}</span>)}</div>
          <div className="console-main">
            <div className="stats"><div><strong>12,840</strong><span>Active servers</span></div><div><strong>48ms</strong><span>Avg latency</span></div><div><strong>₹18.4L</strong><span>Monthly revenue</span></div></div>
            <div className="chips">{controls.map(item => <button key={item}>{item}</button>)}</div>
            <div className="admin-grid">{admin.map(item => <span key={item}>{item}</span>)}</div>
          </div>
        </div>
      </Section>

      <Section eyebrow="Security & Integrations" title="Enterprise-grade protection with real-world workflows" className="security" id="security">
        <div className="feature-grid">{features.map(feature => <div className="feature" key={feature}><span>✦</span>{feature}</div>)}</div>
        <div className="flow card">Choose Plan → Configure → Create Order → UPI Payment → Verification → Auto Deploy → Invoice → Discord Notification → Email Confirmation</div>
      </Section>

      <Section eyebrow="Social proof" title="Built for fast-growing hosting teams">
        <div className="reviews"><blockquote>“Onyx Cloud gives our community instant game servers and automated billing without sacrificing security.”<cite>— Maya, Game Network Founder</cite></blockquote><blockquote>“The dashboard feels premium, fast, and ready for serious cloud operations.”<cite>— Aarav, SaaS Engineer</cite></blockquote></div>
      </Section>

      <footer id="contact" className="footer glass">
        <div><h2>Onyx Cloud</h2><p>Affordable, high-performance cloud hosting with enterprise security, instant deployment, and 24/7 support.</p></div>
        <div className="footer-links"><a>Hosting</a><a>Domains</a><a>Knowledge Base</a><a>Status Page</a><a>Privacy Policy</a><a>Terms of Service</a><a>Refund Policy</a><a>Discord</a><a>Instagram</a><a>GitHub</a></div>
        <p>Copyright © 2026 Onyx Cloud</p>
      </footer>
    </main>
  );
}
