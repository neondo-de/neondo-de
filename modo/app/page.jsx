"use client";

import { useMemo, useState } from "react";
import {
  Activity, ArrowDownLeft, ArrowUpRight, ArrowUpRightFromSquare, BadgeCheck,
  Bell, Blocks, Bot, Check, CheckCheck, ChevronDown, ChevronRight, CircleHelp,
  Clock3, Code2, CreditCard, ExternalLink, Fingerprint, Gauge, LockKeyhole,
  Menu, MoreHorizontal, Plus, ReceiptText, RefreshCw, Shield, ShieldAlert,
  ShieldCheck, SlidersHorizontal, Sparkles, Wallet, X, Zap
} from "lucide-react";

const initialRequests = [
  { id: "req_1049", title: "Running trainers", merchant: "Northstar Sports", amount: 89, category: "Shopping", agent: "ShopMate", time: "Just now", reason: "Matches the product and €100 single-purchase limit.", status: "pending", icon: "shoe" },
  { id: "req_1048", title: "Weekend hotel booking", merchant: "Staywise", amount: 150, category: "Travel", agent: "TravelMate", time: "8 min ago", reason: "Above the €100 single-purchase limit. Approval is required.", status: "pending", icon: "hotel" },
];

const initialTransactions = [
  { id: "TX-0921", name: "Monthly music plan", merchant: "Soundwave", amount: 9.99, state: "Approved", date: "Today, 09:14", type: "Subscription" },
  { id: "TX-0918", name: "Coffee order", merchant: "Roast & Co.", amount: 6.40, state: "Approved", date: "Yesterday, 16:42", type: "Food & drink" },
  { id: "TX-0912", name: "Unrecognised subscription", merchant: "Unknown merchant", amount: 24.00, state: "Blocked", date: "Yesterday, 11:06", type: "Recurring payment" },
];

const money = (n) => new Intl.NumberFormat("en-DE", { style: "currency", currency: "EUR" }).format(n);

function Logo({ small = false }) {
  return <div className={small ? "brand-mark small" : "brand-mark"}><span>m</span></div>;
}

function Badge({ tone = "neutral", children }) {
  return <span className={"badge " + tone}><i />{children}</span>;
}

function Metric({ label, value, note, icon: Icon, tone }) {
  return <div className="metric-card"><div className={"metric-icon " + tone}><Icon size={18}/></div><div className="metric-label">{label}</div><div className="metric-value">{value}</div><div className="metric-note">{note}</div></div>;
}

function RequestRow({ item, onOpen }) {
  return (
    <button className="request-row" onClick={() => onOpen(item)}>
      <div className={"merchant-icon " + (item.category === "Travel" ? "lavender" : "peach")}>{item.category === "Travel" ? "✦" : "↗"}</div>
      <div className="request-copy"><strong>{item.title}</strong><span>{item.merchant} · {item.agent}</span></div>
      <div className="request-amount"><strong>{money(item.amount)}</strong><span>{item.time}</span></div>
      <ChevronRight className="row-chevron" size={17}/>
    </button>
  );
}

function Modal({ request, onClose, onApprove, onBlock }) {
  if (!request) return null;
  const isPending = request.status === "pending";
  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <section className="modal-card">
        <button className="icon-button modal-close" onClick={onClose} aria-label="Close"><X size={18}/></button>
        <div className="modal-symbol"><ShieldCheck size={26}/></div>
        <div className="eyebrow">MODO PURCHASE REVIEW</div>
        <h2>{request.title}</h2>
        <p className="muted">{request.merchant} · Requested by {request.agent}</p>
        <div className="modal-amount">{money(request.amount)}</div>
        <Badge tone={request.amount <= 100 ? "green" : "amber"}>{request.amount <= 100 ? "Within single-purchase limit" : "Above single-purchase limit"}</Badge>
        <div className="review-facts">
          <div><span>Purchase limit</span><strong>€100.00</strong></div>
          <div><span>Monthly budget remaining</span><strong>€714.00</strong></div>
          <div><span>Payment type</span><strong>One-time purchase</strong></div>
          <div><span>Policy check</span><strong>{request.amount <= 100 ? "Passed" : "Approval required"}</strong></div>
        </div>
        <div className="policy-explain"><Shield size={17}/><span>{request.reason} This demo does not connect to a real payment provider.</span></div>
        {isPending ? (
          <div className="modal-actions">
            <button className="button button-quiet" onClick={() => onBlock(request)}>Block request</button>
            <button className="button button-primary" onClick={() => onApprove(request)}>Approve demo</button>
          </div>
        ) : <button className="button button-primary full" onClick={onClose}>Done</button>}
      </section>
    </div>
  );
}

export default function Home() {
  const [active, setActive] = useState("Overview");
  const [menuOpen, setMenuOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [requests, setRequests] = useState(initialRequests);
  const [transactions, setTransactions] = useState(initialTransactions);
  const [toast, setToast] = useState("");
  const [agents, setAgents] = useState([
    { name: "ShopMate", detail: "Shopping assistant", status: true, limit: 100, initials: "S", color: "purple" },
    { name: "TravelMate", detail: "Travel planner", status: true, limit: 100, initials: "T", color: "blue" },
    { name: "Foodie", detail: "Food & delivery", status: false, limit: 30, initials: "F", color: "orange" },
  ]);
  const [showNewRule, setShowNewRule] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showReceipt, setShowReceipt] = useState(null);

  const pending = requests.filter(r => r.status === "pending").length;
  const approvedToday = transactions.filter(t => t.state === "Approved").length;

  function notify(message) {
    setToast(message);
    window.clearTimeout(window.__modoToast);
    window.__modoToast = window.setTimeout(() => setToast(""), 3000);
  }

  function approve(item) {
    setRequests(prev => prev.map(r => r.id === item.id ? { ...r, status: "approved" } : r));
    const tx = { id: "MD-" + Math.floor(1000 + Math.random() * 9000), name: item.title, merchant: item.merchant, amount: item.amount, state: "Demo approved", date: "Just now", type: item.category, receipt: true };
    setTransactions(prev => [tx, ...prev]);
    setSelected(null);
    notify("Demo approval recorded. No payment was made.");
    setShowReceipt({ ...tx, agent: item.agent, authorised: item.amount, budget: 100, remaining: 100 - item.amount });
  }

  function block(item) {
    setRequests(prev => prev.map(r => r.id === item.id ? { ...r, status: "blocked" } : r));
    const tx = { id: "MD-" + Math.floor(1000 + Math.random() * 9000), name: item.title, merchant: item.merchant, amount: item.amount, state: "Blocked", date: "Just now", type: item.category };
    setTransactions(prev => [tx, ...prev]);
    setSelected(null);
    notify("Request blocked in the demo.");
  }

  function simulatePurchase(amount) {
    const item = {
      id: "demo_" + amount + "_" + Date.now(),
      title: amount <= 100 ? "Running trainers" : "Premium headphones",
      merchant: amount <= 100 ? "Northstar Sports" : "Audio District",
      amount, category: "Shopping", agent: "ShopMate",
      time: "Just now",
      reason: amount <= 100 ? "Matches the product and your spending rules." : "The request exceeds your €100 single-purchase limit.",
      status: "pending"
    };
    setSelected(item);
  }

  const nav = [
    { section: "WORKSPACE", items: [
      { name: "Overview", icon: Gauge },
      { name: "Permissions", icon: SlidersHorizontal, count: "3" },
      { name: "Activity", icon: Activity },
      { name: "Intent receipts", icon: ReceiptText },
    ]},
    { section: "BUILD", items: [
      { name: "Developer lab", icon: Code2 },
      { name: "Security centre", icon: ShieldCheck },
    ]},
  ];

  const pageTitles = {
    "Overview": ["Good morning", "Your money, still in your control."],
    "Permissions": ["Agent permissions", "Set the boundaries. Let your agents do the rest."],
    "Activity": ["Activity", "Every request, decision and outcome in one place."],
    "Intent receipts": ["Intent receipts", "A clear record of what you authorised."],
    "Developer lab": ["Developer lab", "The control layer for AI-powered commerce."],
    "Security centre": ["Security centre", "Your account protections and audit trail."],
  };

  function toggleAgent(index) {
    setAgents(prev => prev.map((a, i) => i === index ? { ...a, status: !a.status } : a));
    notify("Agent permission updated in this demo.");
  }

  const current = pageTitles[active];

  return (
    <main className="app-shell">
      <aside className={"sidebar " + (menuOpen ? "open" : "")}>
        <div className="sidebar-brand"><Logo/><div><strong>MODO</strong><span>AI money control</span></div></div>
        <div className="workspace-switch"><div className="workspace-dot">O</div><div><strong>Personal workspace</strong><span>Free preview</span></div><ChevronDown size={15}/></div>
        {nav.map(group => <div className="nav-group" key={group.section}><div className="nav-label">{group.section}</div>{group.items.map(item => {
          const Icon = item.icon;
          return <button key={item.name} className={"nav-item " + (active === item.name ? "active" : "")} onClick={() => {setActive(item.name);setMenuOpen(false);}}><Icon size={18}/><span>{item.name}</span>{item.count && <em>{item.count}</em>}</button>;
        })}</div>)}
        <div className="sidebar-bottom">
          <div className="help-card"><div className="help-icon"><CircleHelp size={17}/></div><strong>Need a hand?</strong><span>Explore how MODO keeps agents in check.</span><button onClick={() => setActive("Developer lab")}>Explore MODO <ArrowUpRight size={14}/></button></div>
          <div className="profile-row"><div className="avatar">O</div><div><strong>Workspace owner</strong><span>Personal account</span></div><MoreHorizontal size={19}/></div>
        </div>
      </aside>

      {menuOpen && <button className="mobile-scrim" onClick={() => setMenuOpen(false)} aria-label="Close navigation"/>}

      <section className="main-area">
        <header className="topbar">
          <button className="mobile-menu icon-button" onClick={() => setMenuOpen(true)} aria-label="Open menu"><Menu size={20}/></button>
          <div className="breadcrumb"><span>Workspace</span><ChevronRight size={14}/><strong>{active}</strong></div>
          <div className="top-actions"><span className="preview-pill"><i/> Demo environment</span><button className="icon-button notification" onClick={() => notify("You're all caught up.")}><Bell size={18}/><b/></button><div className="avatar small-avatar">O</div></div>
        </header>

        <div className="page-content">
          <div className="page-heading"><div><div className="eyebrow">{current[0].toUpperCase()} · MODO WORKSPACE</div><h1>{current[0] === "Good morning" ? "Good morning 👋" : current[0]}</h1><p>{current[1]}</p></div><button className="button button-dark" onClick={() => simulatePurchase(89)}><Plus size={16}/> Try a purchase</button></div>

          {active === "Overview" && <div className="dashboard-grid">
            <section className="hero-card">
              <div className="hero-top"><div className="hero-label"><span className="hero-spark"><Sparkles size={14}/></span> YOUR SPENDING CONTROL</div><span className="hero-chip">Personal preview</span></div>
              <div className="hero-copy"><h2>Money moves.<br/><span>You stay in charge.</span></h2><p>Give your AI the freedom to help, without handing over the keys.</p></div>
              <div className="hero-bottom"><div><span className="hero-small">Monthly protected budget</span><strong>€1,200<span>.00</span></strong></div><div className="hero-orb"><Wallet size={28}/></div></div>
              <div className="hero-progress"><span style={{width:"40.5%"}}/></div><div className="hero-progress-meta"><span>€486 used</span><span>€714 remaining</span></div>
              <div className="hero-decoration one"/><div className="hero-decoration two"/>
            </section>
            <section className="status-card">
              <div className="status-heading"><div className="status-icon"><ShieldCheck size={20}/></div><Badge tone="green">All protected</Badge></div>
              <h3>Your agents are<br/>under control.</h3>
              <p>Every purchase request is checked against your rules before it can move forward.</p>
              <div className="status-footer"><span><i/> Policy engine active</span><span>Updated just now</span></div>
            </section>

            <div className="metrics-grid">
              <Metric label="Active agents" value={agents.filter(a=>a.status).length.toString()} note="Out of 3 connected" icon={Bot} tone="violet"/>
              <Metric label="Requests this month" value="28" note="+6 this week" icon={Activity} tone="blue"/>
              <Metric label="Blocked by MODO" value="4" note="Outside your rules" icon={ShieldAlert} tone="orange"/>
            </div>

            <section className="panel requests-panel">
              <div className="panel-header"><div><h3>Needs your attention</h3><p>Review requests from your AI agents.</p></div><Badge tone="amber">{pending} pending</Badge></div>
              <div className="request-list">{requests.filter(r=>r.status === "pending").length ? requests.filter(r=>r.status === "pending").map(item=><RequestRow key={item.id} item={item} onOpen={setSelected}/>) : <div className="empty-state"><CheckCheck size={24}/><strong>You're all caught up</strong><span>No purchase requests need attention.</span></div>}</div>
              <div className="panel-foot"><button className="text-button" onClick={() => setActive("Activity")}>View all activity <ArrowUpRight size={15}/></button></div>
            </section>

            <section className="panel agents-panel">
              <div className="panel-header"><div><h3>Connected agents</h3><p>Keep an eye on who can spend.</p></div><button className="text-button" onClick={() => setActive("Permissions")}>Manage <ArrowUpRight size={15}/></button></div>
              <div className="agent-list">{agents.map((a,i)=><div className="agent-row" key={a.name}><div className={"agent-avatar "+a.color}>{a.initials}</div><div className="agent-copy"><strong>{a.name}</strong><span>{a.detail}</span></div><div className="agent-limit">{money(a.limit)}<span>per purchase</span></div><button className={"switch "+(a.status?"on":"")} onClick={()=>toggleAgent(i)} aria-label={"Toggle "+a.name}><span/></button></div>)}</div>
            </section>

            <section className="panel activity-panel">
              <div className="panel-header"><div><h3>Recent activity</h3><p>A transparent trail of decisions.</p></div><button className="text-button" onClick={() => setActive("Activity")}>See all <ArrowUpRight size={15}/></button></div>
              <div className="transaction-list">{transactions.slice(0,3).map((t,i)=><div className="transaction-row" key={t.id}><div className={"transaction-symbol "+(t.state==="Blocked"?"blocked":"")}>{t.state==="Blocked"?<ShieldAlert size={17}/>:<ArrowUpRight size={17}/>}</div><div className="transaction-copy"><strong>{t.name}</strong><span>{t.merchant} · {t.date}</span></div><div className="transaction-result"><strong>{money(t.amount)}</strong><Badge tone={t.state==="Blocked"?"red":"green"}>{t.state}</Badge></div></div>)}</div>
            </section>
          </div>}

          {active === "Permissions" && <div className="content-stack">
            <section className="panel wide-panel"><div className="panel-header"><div><h3>Who can spend?</h3><p>Turn agents on or off and set individual boundaries.</p></div><button className="button button-primary" onClick={()=>setShowNewRule(true)}><Plus size={16}/> Add a rule</button></div>
              {agents.map((a,i)=><div className="permission-row" key={a.name}><div className={"agent-avatar "+a.color}>{a.initials}</div><div className="agent-copy"><strong>{a.name}</strong><span>{a.detail}</span></div><div className="permission-limit"><span>Single purchase limit</span><strong>{money(a.limit)}</strong></div><button className={"switch "+(a.status?"on":"")} onClick={()=>toggleAgent(i)}><span/></button></div>)}
            </section>
            <section className="panel wide-panel"><div className="panel-header"><div><h3>Your global rules</h3><p>Defaults applied to every connected agent.</p></div><Badge tone="green">Active</Badge></div>
              <div className="rule-row"><div className="rule-icon green"><ShieldCheck size={18}/></div><div><strong>Ask before purchases over €100</strong><span>No agent can exceed the limit without approval.</span></div><Badge tone="green">Enabled</Badge></div>
              <div className="rule-row"><div className="rule-icon violet"><RefreshCw size={18}/></div><div><strong>Block new subscriptions</strong><span>Recurring payments require a separate approval.</span></div><Badge tone="green">Enabled</Badge></div>
              <div className="rule-row"><div className="rule-icon blue"><LockKeyhole size={18}/></div><div><strong>Only approved merchants</strong><span>Agents cannot purchase from unknown merchants.</span></div><Badge tone="green">Enabled</Badge></div>
            </section>
          </div>}

          {active === "Activity" && <section className="panel wide-panel"><div className="panel-header"><div><h3>All activity</h3><p>Every request and decision, including demo actions.</p></div><Badge tone="neutral">{transactions.length} records</Badge></div>{transactions.map(t=><div className="transaction-row larger" key={t.id}><div className={"transaction-symbol "+(t.state==="Blocked"?"blocked":"")}><ReceiptText size={17}/></div><div className="transaction-copy"><strong>{t.name}</strong><span>{t.merchant} · {t.id} · {t.date}</span></div><div className="transaction-result"><strong>{money(t.amount)}</strong><Badge tone={t.state==="Blocked"?"red":"green"}>{t.state}</Badge></div></div>)}</section>}

          {active === "Intent receipts" && <section className="panel wide-panel"><div className="panel-header"><div><h3>Your purchase records</h3><p>Proof of what the user intended and what was approved.</p></div><Badge tone="green">Audit trail</Badge></div>{transactions.filter(t=>t.state!=="Blocked").map(t=><div className="receipt-row" key={t.id}><div className="receipt-icon"><ReceiptText size={19}/></div><div className="transaction-copy"><strong>{t.name}</strong><span>{t.merchant} · {t.date}</span></div><div className="transaction-result"><strong>{money(t.amount)}</strong><button className="text-button" onClick={()=>setShowReceipt({...t,agent:"ShopMate",authorised:t.amount,budget:100,remaining:100-t.amount})}>View receipt <ChevronRight size={14}/></button></div></div>)}{transactions.filter(t=>t.state!=="Blocked").length===0&&<div className="empty-state">No receipts yet.</div>}</section>}

          {active === "Developer lab" && <div className="content-stack"><section className="developer-hero"><div className="eyebrow">ONE API · USER-DEFINED RULES</div><h2>Give agents the ability to act.<br/><span>Not unlimited authority.</span></h2><p>Integrate purchase intent, policy checks and evidence into your AI commerce experience.</p><div className="developer-stats"><div><strong>3</strong><span>Policy decisions</span></div><div><strong>1</strong><span>Intent receipt</span></div><div><strong>0</strong><span>Real payments in demo</span></div></div></section><section className="panel wide-panel"><div className="panel-header"><div><h3>Example authorisation request</h3><p>Illustrative API contract — not connected to a live backend.</p></div><button className="text-button" onClick={()=>{navigator.clipboard?.writeText('POST /v1/authorizations\n{ "agent_id": "shopmate", "amount": 89, "currency": "EUR", "merchant": "Northstar Sports", "purpose": "Running trainers" }');setCopied(true);notify("Example copied.");}}><Code2 size={15}/> {copied?"Copied":"Copy example"}</button></div><pre className="code-block"><code>{`POST /v1/authorizations
Content-Type: application/json

{
  "agent_id": "shopmate",
  "amount": 89.00,
  "currency": "EUR",
  "merchant": "Northstar Sports",
  "purpose": "Running trainers",
  "recurring": false
}

// Example policy response
{
  "decision": "ASK",
  "reason": "User approval required",
  "policy_id": "pol_100"
}`}</code></pre></section></div>}

          {active === "Security centre" && <div className="content-stack"><section className="security-hero"><div className="security-big"><ShieldCheck size={30}/></div><div><Badge tone="green">Demo protections enabled</Badge><h2>Your rules are your safety net.</h2><p>See what MODO checks and what it records.</p></div></section><section className="panel wide-panel"><div className="panel-header"><div><h3>Protection settings</h3><p>Illustrative controls for the product concept.</p></div></div><div className="rule-row"><div className="rule-icon green"><Fingerprint size={18}/></div><div><strong>Approval for high-value purchases</strong><span>Ask before a request exceeds the configured limit.</span></div><Badge tone="green">On</Badge></div><div className="rule-row"><div className="rule-icon violet"><RefreshCw size={18}/></div><div><strong>Recurring payment protection</strong><span>Flag subscription and repeat-payment requests.</span></div><Badge tone="green">On</Badge></div><div className="rule-row"><div className="rule-icon blue"><LockKeyhole size={18}/></div><div><strong>Agent access revocation</strong><span>Disable an agent's permission from this workspace.</span></div><Badge tone="green">On</Badge></div></section></div>}
        </div>
        <footer className="app-footer"><span>© 2026 MODO · Product concept</span><span><i/> Demo mode · No real funds or payment credentials</span></footer>
      </section>

      <Modal request={selected} onClose={() => setSelected(null)} onApprove={approve} onBlock={block}/>
      {showReceipt && <div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&setShowReceipt(null)}><section className="modal-card receipt-modal"><button className="icon-button modal-close" onClick={()=>setShowReceipt(null)}><X size={18}/></button><div className="modal-symbol"><ReceiptText size={25}/></div><div className="eyebrow">MODO INTENT RECEIPT</div><h2>Purchase record</h2><div className="modal-amount">{money(showReceipt.amount)}</div><Badge tone="green">{showReceipt.state || "Demo approved"}</Badge><div className="review-facts"><div><span>Reference</span><strong>{showReceipt.id}</strong></div><div><span>Agent</span><strong>{showReceipt.agent || "ShopMate"}</strong></div><div><span>Merchant</span><strong>{showReceipt.merchant}</strong></div><div><span>Authorised amount</span><strong>{money(showReceipt.authorised ?? showReceipt.amount)}</strong></div><div><span>Original instruction</span><strong>{showReceipt.name}</strong></div></div><div className="policy-explain"><ShieldCheck size={17}/><span>Demo record only. It demonstrates the evidence MODO would preserve after a real authorised transaction.</span></div><button className="button button-primary full" onClick={()=>{navigator.clipboard?.writeText(JSON.stringify(showReceipt,null,2));notify("Receipt data copied.");}}>Copy receipt data</button></section></div>}
      {showNewRule && <div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&setShowNewRule(false)}><section className="modal-card"><button className="icon-button modal-close" onClick={()=>setShowNewRule(false)}><X size={18}/></button><div className="modal-symbol"><SlidersHorizontal size={24}/></div><div className="eyebrow">NEW POLICY</div><h2>Create a spending rule</h2><p className="muted">This control is a product demo and saves only in page state.</p><label className="input-label">Rule name<input className="text-input" defaultValue="Ask before expensive purchases"/></label><label className="input-label">Maximum purchase amount<input className="text-input" type="number" defaultValue="100"/></label><button className="button button-primary full" onClick={()=>{setShowNewRule(false);notify("Demo rule created in this session.");}}>Save demo rule</button></section></div>}
      {toast && <div className="toast"><Check size={16}/>{toast}</div>}
      <button className="floating-demo" onClick={()=>simulatePurchase(150)}><Zap size={15}/> Try blocked purchase</button>
    </main>
  );
}