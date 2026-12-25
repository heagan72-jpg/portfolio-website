import React, { useRef, useState } from 'react';
import Signature from './Signature';
import { readingProgress, useScrollProgress } from '../hooks';
import { FileText } from 'lucide-react';
import { WhatsAppIcon, GitHubIcon, LinkedInIcon, InstagramIcon } from './SocialIcons';
import { CV, SOCIALS } from '../data/links';

const ICONS = { GitHub: GitHubIcon, LinkedIn: LinkedInIcon, Instagram: InstagramIcon, WhatsApp: WhatsAppIcon };
const WHATSAPP_PHONE = import.meta.env.VITE_WHATSAPP_PHONE || '';

export default function Footer() {
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const signRef = useRef(null);
  useScrollProgress(signRef, readingProgress);

  const handleSend = (e) => {
    e.preventDefault();
    const text = `Hi Wilyman! I came across your portfolio.\n\n*Name:* ${name.trim()}\n*Message:* ${message.trim()}`;
    window.open(`https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <footer id="contact" className="contact">
      <div ref={signRef} className="wrap sign-off"><Signature /></div>
      <div className="wrap contact-grid">
        <div>
          <h2 className="title">Send me a message</h2>
          <p className="contact-lead">Have a project, a question or an event to shoot? WhatsApp opens with your message ready to send.</p>
          <ul className="socials">
            {SOCIALS.map(({ label, url }) => {
              const Icon = ICONS[label];
              return (
                <li key={label}>
                  <a href={url} target="_blank" rel="noreferrer"><Icon className="w-5 h-5" /> {label}</a>
                </li>
              );
            })}
            <li><a href={CV} target="_blank" rel="noreferrer"><FileText size={20} aria-hidden="true" /> My CV</a></li>
          </ul>
        </div>
        <form onSubmit={handleSend}>
          <label htmlFor="contactName">Your name</label>
          <input id="contactName" type="text" required pattern=".*\S.*" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
          <label htmlFor="contactMessage">Message</label>
          <textarea id="contactMessage" rows={5} required value={message} onChange={(e) => setMessage(e.target.value)} />
          <button type="submit" className="btn"><WhatsAppIcon className="w-5 h-5" /> Open in WhatsApp</button>
        </form>
      </div>
      <p className="wrap copyright">© 2026 Wilyman Heagan</p>
    </footer>
  );
}
