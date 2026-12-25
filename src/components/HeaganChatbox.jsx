import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Send, X, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { useProjects } from '../context/ProjectsContext';
import { useTheme } from '../context/ThemeContext';
import { sendChatMessage } from '../services/aiService';
import { beep, isMuted, playFile, setMuted } from '../services/sounds';
import { prefersStill } from '../hooks';

const WELCOME = {
  id: 0,
  sender: 'heagan',
  text: "Hey, welcome! I'm Apex, the AI helper on this page. Ask about Heagan's projects, tools or studies, and I'll show you.",
  actions: [],
  followUps: ['Who is Heagan?', 'Show me the projects', 'What tools does Heagan use?', 'How can I contact Heagan?']
};
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// mood is shared with the character: 'idle' | 'thinking' | 'talking'
export default function HeaganChatbox({ open, onClose, mood, setMood, question }) {
  const { projects, languages, homeContent } = useProjects();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [messages, setMessages] = useState([WELCOME]);
  const [input, setInput] = useState('');
  const [typed, setTyped] = useState(Infinity); // words of the newest reply shown so far
  const [quiet, setQuiet] = useState(isMuted);
  const logRef = useRef(null);
  const inputRef = useRef(null);
  const run = useRef(0); // increases on every send or clear, so an outdated reply is dropped
  const latest = messages[messages.length - 1];
  const busy = mood !== 'idle';

  const follow = (to) => {
    navigate(to);
    if (window.innerWidth < 900) onClose(); // the panel would cover the destination
  };

  const send = async (text) => {
    const query = text.trim();
    if (!query || busy) return;
    const id = ++run.current;
    setMessages((prev) => [...prev, { id: `u${id}`, sender: 'user', text: query }]);
    setInput('');
    setMood('thinking');
    playFile('f1_radio');

    const [result] = await Promise.all([
      sendChatMessage(query, messages, { projects, languages, home: homeContent }),
      wait(900) // long enough for the helmet and radio animation to read
    ]);
    if (id !== run.current) return;

    setMessages((prev) => [...prev, { ...result, id: `h${id}`, sender: 'heagan', text: result.reply }]);
    setMood('talking');
    if (result.theme && result.theme !== theme) toggleTheme();
    if (result.go) follow(result.go);

    if (!prefersStill()) {
      const total = result.reply.split(' ').length;
      const step = Math.min(45, 2600 / total); // long answers finish within about 2.6 seconds
      for (let shown = 1; shown <= total; shown++) {
        setTyped(shown);
        await wait(step);
        if (id !== run.current) return;
      }
    }
    setTyped(Infinity);
    setMood('idle');
    beep(880, 1175);
  };

  const clear = () => {
    run.current++;
    setMessages([WELCOME]);
    setTyped(Infinity);
    setMood('idle');
  };

  // Scroll only the log; scrollIntoView would move the whole page
  useEffect(() => {
    logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [messages, typed, mood]);

  // Skip on touch screens, where focus opens the keyboard over the chat
  useEffect(() => {
    if (open && window.matchMedia('(pointer: fine)').matches) inputRef.current.focus();
  }, [open]);

  // A question asked by tapping the character's speech bubble
  useEffect(() => {
    if (question) send(question.text);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [question]);

  return (
    <section
      className={`chat ${open ? 'is-open' : ''} ${busy ? 'is-busy' : ''}`}
      inert={!open}
      aria-label="Chat with Apex"
      onKeyDown={(e) => { if (e.key === 'Escape') onClose(); }}
    >
      <header className="chat-head">
        <span className="chat-face" aria-hidden="true"><img src="/assets/sprites/mini_avatar_ferrari_helmet.webp" alt="" /></span>
        <div className="chat-name">
          <strong>Apex</strong>
          <span>Automated replies</span>
        </div>
        <span className={`radio-wave ${busy ? 'is-live' : ''}`} aria-hidden="true">
          {Array.from({ length: 9 }, (_, i) => <i key={i} style={{ '--i': i }} />)}
        </span>
        <button type="button" className="icon-btn" aria-label={quiet ? 'Turn sound on' : 'Turn sound off'} onClick={() => { setMuted(!quiet); setQuiet(!quiet); }}>
          {quiet ? <VolumeX size={18} /> : <Volume2 size={18} />}
        </button>
        <button type="button" className="icon-btn" aria-label="Start a new chat" onClick={clear}><RotateCcw size={18} /></button>
        <button type="button" className="icon-btn" aria-label="Close chat" onClick={onClose}><X size={20} /></button>
      </header>

      <div className="chat-log" ref={logRef}>
        {messages.map((m) => {
          const streaming = m === latest && m.sender === 'heagan' && mood === 'talking';
          return (
            <div key={m.id} className={`msg msg-${m.sender}`}>
              <p>{streaming ? m.text.split(' ').slice(0, typed).join(' ') : m.text}</p>
              {!streaming && m.actions?.length > 0 && (
                <div className={`msg-actions ${m.actions.some((a) => a.image) ? 'has-cards' : ''}`}>
                  {m.actions.map((a, i) => (a.image
                    ? <button key={a.label} type="button" className="chat-card" style={{ '--i': i }} onClick={() => follow(a.to)}><img src={a.image} alt="" /><strong>{a.label}</strong><span>{a.note}</span></button>
                    : a.href
                    ? <a key={a.label} className="btn btn-quiet btn-text" style={{ '--i': i }} href={a.href} target="_blank" rel="noreferrer">{a.label}</a>
                    : <button key={a.label} type="button" className="btn btn-quiet btn-text" style={{ '--i': i }} onClick={() => follow(a.to)}>{a.label}</button>))}
                </div>
              )}
            </div>
          );
        })}
        {mood === 'thinking' && <div className="msg msg-heagan thinking" aria-hidden="true"><i /><i /><i /></div>}
      </div>
      {/* Screen readers get each finished reply once instead of word by word */}
      <p className="sr-only" aria-live="polite">{mood === 'idle' && latest.sender === 'heagan' && messages.length > 1 ? latest.text : ''}</p>

      {!busy && latest.followUps?.length > 0 && (
        <div className="chat-chips" key={latest.id}>
          {latest.followUps.map((q, i) => <button key={q} type="button" style={{ '--i': i }} onClick={() => send(q)}>{q}</button>)}
        </div>
      )}

      <form className="chat-form" onSubmit={(e) => { e.preventDefault(); send(input); }}>
        <input ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)} maxLength={300} placeholder="Ask about Heagan's work" aria-label="Your question" />
        <button type="submit" className="btn" disabled={!input.trim() || busy} aria-label="Send"><Send size={18} /></button>
      </form>
    </section>
  );
}
