  import React, { useState, useEffect, useRef } from 'react';
  import { Mail, Phone, MessagesSquare, X } from 'lucide-react';
  import { company } from '../data/content';
  import '../styles/floating.css'; // loads its own styles

  /* Telegram logo (lucide has none) */
  const TelegramIcon = ({ size = 24 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M21.9 4.3 18.7 19.6c-.2 1.1-.9 1.3-1.8.8l-4.9-3.6-2.4 2.3c-.3.3-.5.5-1 .5l.4-5 9.1-8.2c.4-.4-.1-.5-.6-.2L6.3 13.3 1.5 11.8c-1-.3-1-1 .2-1.5L20.4 3.1c.9-.3 1.6.2 1.5 1.2Z" />
    </svg>
  );

  const emptyForm = { name: '', email: '', message: '', policy: false };
  const emptyCall = { name: '', code: '', phone: '', policy: false };

  /* sends the details straight to your inbox (no mail app opens) */
  async function sendToInbox(fields) {
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ access_key: company.formKey, ...fields }),
      });
      const data = await res.json();
      return data.success === true;
    } catch {
      return false;
    }
  }

  export default function FloatingContact() {
    const [open, setOpen] = useState(false);         // the 4-option menu
    const [formOpen, setFormOpen] = useState(false); // the Email Request popup
    const [callOpen, setCallOpen] = useState(false); // the Call Request popup
    const [form, setForm] = useState(emptyForm);
    const [call, setCall] = useState(emptyCall);
    const [status, setStatus] = useState('idle');         // email form: idle | sending | sent | error
    const [callStatus, setCallStatus] = useState('idle'); // call form:  idle | sending | sent | error
    const box = useRef(null);

    const active = open || formOpen || callOpen;

    const closeAll = () => { setOpen(false); setFormOpen(false); setCallOpen(false); };

    // outside click closes everything; Escape closes everything
    useEffect(() => {
      const onClick = (e) => {
        if (box.current && !box.current.contains(e.target)) closeAll();
      };
      const onKey = (e) => { if (e.key === 'Escape') closeAll(); };
      document.addEventListener('mousedown', onClick);
      document.addEventListener('keydown', onKey);
      return () => {
        document.removeEventListener('mousedown', onClick);
        document.removeEventListener('keydown', onKey);
      };
    }, []);

    // Email Now -> opens the visitor's email app (plain link, no form)
    const emailNowLink =
      'mailto:' + company.email +
      '?subject=' + encodeURIComponent('Enquiry from ASP Global website');

    // main button: close whatever is open, otherwise open the menu
    const toggle = () => {
      if (formOpen || callOpen) { setFormOpen(false); setCallOpen(false); return; }
      setOpen(!open);
    };

    // Email Request -> close menu, open popup form
    const openForm = () => {
      setOpen(false);
      setCallOpen(false);
      setStatus('idle');
      setFormOpen(true);
    };

    // Call Request -> close menu, open phone popup
    const openCall = () => {
      setOpen(false);
      setFormOpen(false);
      setCallStatus('idle');
      setCallOpen(true);
    };

    const onChange = (e) => {
      const { name, type, value, checked } = e.target;
      setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
    };

    const onCallChange = (e) => {
      const { name, type, value, checked } = e.target;
      setCall((c) => ({ ...c, [name]: type === 'checkbox' ? checked : value }));
    };

    // Email Request: Send -> straight to your inbox
    const submit = async (e) => {
      e.preventDefault();
      if (status === 'sending') return;
      setStatus('sending');
      const ok = await sendToInbox({
        subject: 'Website enquiry from ' + form.name,
        from_name: form.name,
        name: form.name,
        email: form.email,          // visitor's email: you can reply straight to it
        message: form.message,
      });
      if (ok) { setStatus('sent'); setForm(emptyForm); }
      else setStatus('error');
    };

    // Call Request: Send -> straight to your inbox
    const submitCall = async (e) => {
      e.preventDefault();
      if (callStatus === 'sending') return;
      setCallStatus('sending');
      const who = call.name || 'a visitor';
      const number = (call.code + ' ' + call.phone).trim();
      const ok = await sendToInbox({
        subject: 'Call request from ' + who,
        from_name: who,
        name: call.name || '-',
        phone: number,
        message: 'Please call me back.\n\nName: ' + (call.name || '-') + '\nPhone: ' + number,
      });
      if (ok) { setCallStatus('sent'); setCall(emptyCall); }
      else setCallStatus('error');
    };

    const tab = open ? 0 : -1; // keep hidden links out of keyboard focus
    const ft = formOpen ? 0 : -1;
    const ct = callOpen ? 0 : -1;

    return (
      <div
        className={
          'fc' +
          (active ? ' is-open' : '') +
          (open ? ' menu-open' : '') +
          (formOpen ? ' form-open' : '') +
          (callOpen ? ' call-open' : '')
        }
        ref={box}
      >
        {/* ---------- popup form (Email Request) ---------- */}
        <div className="fm" aria-hidden={!formOpen}>
          <button className="fm-close" type="button" aria-label="Close form" tabIndex={ft} onClick={() => setFormOpen(false)}>
            <X size={20} strokeWidth={2.2} />
          </button>

          <div className="fm-head">Send email for us</div>

          <form className="fm-body" onSubmit={submit}>
            <label>
              <span>Name <i>*</i></span>
              <input name="name" required value={form.name} onChange={onChange} placeholder="Your Name" tabIndex={ft} />
            </label>

            <label>
              <span>Email <i>*</i></span>
              <input name="email" type="email" required value={form.email} onChange={onChange} placeholder="Input your email" tabIndex={ft} />
            </label>

            <label>
              <span>Message <i>*</i></span>
              <textarea name="message" rows="3" required value={form.message} onChange={onChange} placeholder="Write your message" tabIndex={ft} />
            </label>

            <label className="fm-policy">
              <input name="policy" type="checkbox" required checked={form.policy} onChange={onChange} tabIndex={ft} />
              <span>Accept policy <i>*</i></span>
            </label>

            <button className="fm-send" type="submit" tabIndex={ft} disabled={status === 'sending'}>
              {status === 'sending' ? 'Sending...' : 'Send'}
            </button>

            {status === 'sent' && <p className="fm-note">Thank you! Your message has been sent. We will get back to you soon.</p>}
            {status === 'error' && <p className="fm-note fm-err">Sorry, it could not be sent. Please try again or email {company.email}.</p>}
          </form>
        </div>

        {/* ---------- popup form (Call Request) ---------- */}
        <div className="fm fm-call" aria-hidden={!callOpen}>
          <button className="fm-close" type="button" aria-label="Close form" tabIndex={ct} onClick={() => setCallOpen(false)}>
            <X size={20} strokeWidth={2.2} />
          </button>

          <div className="fm-head">Enter your phone number and we will call you back</div>

          <form className="fm-body" onSubmit={submitCall}>
            <label>
              <span>Name</span>
              <input name="name" value={call.name} onChange={onCallChange} placeholder="Your Name" tabIndex={ct} />
            </label>

            <label>
              <span>Country code <i>*</i></span>
              <input name="code" required value={call.code} onChange={onCallChange} placeholder="+971" inputMode="tel" tabIndex={ct} />
            </label>

            <label>
              <span>Phone <i>*</i></span>
              <input name="phone" type="tel" required value={call.phone} onChange={onCallChange} placeholder="Enter your phone number" inputMode="tel" tabIndex={ct} />
            </label>

            <label className="fm-policy">
              <input name="policy" type="checkbox" required checked={call.policy} onChange={onCallChange} tabIndex={ct} />
              <span>Accept policy <i>*</i></span>
            </label>

            <button className="fm-send" type="submit" tabIndex={ct} disabled={callStatus === 'sending'}>
              {callStatus === 'sending' ? 'Sending...' : 'Send'}
            </button>

            {callStatus === 'sent' && <p className="fm-note">Thank you! We have received your number and will call you back soon.</p>}
            {callStatus === 'error' && <p className="fm-note fm-err">Sorry, it could not be sent. Please try again or call {company.phone}.</p>}
          </form>
        </div>

        {/* ---------- 4-option menu ---------- */}
        <div className="fc-menu" role="menu" aria-hidden={!open}>
          <a className="fc-item" style={{ '--i': 0 }} role="menuitem" tabIndex={tab} href={emailNowLink}>
            <span className="fc-ico fc-orange"><Mail size={24} strokeWidth={1.8} /></span>
            <span className="fc-label">Email Now</span>
          </a>

          <button className="fc-item" style={{ '--i': 1 }} role="menuitem" tabIndex={tab} type="button" onClick={openCall}>
            <span className="fc-ico fc-green"><Phone size={24} fill="currentColor" strokeWidth={1.5} /></span>
            <span className="fc-label">Call Request</span>
          </button>

          <a className="fc-item" style={{ '--i': 2 }} role="menuitem" tabIndex={tab} href={company.telegram} target="_blank" rel="noopener noreferrer">
            <span className="fc-ico fc-dark"><TelegramIcon size={26} /></span>
            <span className="fc-label">Telegram</span>
          </a>

          <button className="fc-item" style={{ '--i': 3 }} role="menuitem" tabIndex={tab} type="button" onClick={openForm}>
            <span className="fc-ico fc-dark"><Mail size={24} strokeWidth={1.8} /></span>
            <span className="fc-label">Email Request</span>
          </button>
        </div>

        {/* ---------- round button ---------- */}
        <button
          className="fc-btn"
          aria-label={active ? 'Close contact menu' : 'Open contact menu'}
          aria-expanded={active}
          onClick={toggle}
        >
          <span className="fc-main">
            <span className="fc-face fc-closed">
              {/* <MessagesSquare size={32} strokeWidth={2} /> */}
              <b>Online<br />Chat</b>
            </span>
            <span className="fc-face fc-x">
              <X size={30} strokeWidth={1.6} />
            </span>
            <i className="fc-dot" />
          </span>
        </button>
      </div>
    );
  }