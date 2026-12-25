import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ArrowUp } from 'lucide-react';
import HeaganChatbox from './HeaganChatbox';
import { SECTION_IDS } from '../data/links';
import { prefersStill, useActiveSection, useStill } from '../hooks';
import { beep, playFile } from '../services/sounds';

const SPRITES = {
  stand: 'mini_avatar_ferrari',
  blink: 'mini_avatar_ferrari_blink',
  suitUp: 'mini_avatar_putting_helmet',
  helmet: 'mini_avatar_ferrari_helmet',
  climb: 'ferrari_f1_car_climbing',
  sit: 'ferrari_f1_car_front',
  drive: 'ferrari_f1_car'
};

// Idle loop: he suits up, sits in the car, then climbs back out
const STORY = [
  ['stand', 3200], ['blink', 160], ['stand', 2400], ['blink', 160], ['suitUp', 520], ['helmet', 1500],
  ['climb', 560], ['sit', 2800], ['climb', 560], ['suitUp', 520], ['blink', 200]
];

// Said at the first section a visitor stops at; tapping the bubble asks the question
const LINES = {
  about: { say: "Want to know more about Heagan?", ask: 'Where does Heagan study?' },
  projects: { say: 'Want a tour of these?', ask: 'Show me the projects' },
  skills: { say: 'Curious about these tools?', ask: 'What tools does Heagan use?' },
  contact: { say: 'You made it! Shall we talk?', ask: 'How can I contact Heagan?' }
};

// Below 900px he is a button in the bottom menu, so he cannot be dragged and does not speak up
const inMenu = () => window.innerWidth < 900;

const CONFETTI = Array.from({ length: 28 }, (_, i) => ({
  '--x': `${-30 - ((i * 47) % 230)}px`,
  '--y': `${-120 - ((i * 71) % 260)}px`,
  '--r': `${(i * 137) % 720}deg`,
  '--c': ['#d9252a', '#ffd338', '#f4f2ee', '#8f8c86'][i % 4],
  '--d': `${(i % 7) * 40}ms`
}));

export default function MiniFerrariAvatar() {
  const { pathname } = useLocation();
  const [chatOpen, setChatOpen] = useState(false);
  const [question, setQuestion] = useState(null);
  const [mood, setMood] = useState('idle');
  const [step, setStep] = useState(0);
  const [driving, setDriving] = useState(false);
  const [launching, setLaunching] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const [bubble, setBubble] = useState(null);
  const [party, setParty] = useState(false);
  const [side, setSide] = useState('right');
  const [bottom, setBottom] = useState(null); // px, set once he has been dragged
  const [dragging, setDragging] = useState(false);
  const ref = useRef(null);
  const drag = useRef(null);
  const said = useRef(new Set());
  const section = useActiveSection(SECTION_IDS, pathname);
  const still = useStill();
  const idle = !chatOpen && !driving && !launching && !dragging && mood === 'idle';

  // Scrolling: he leans into it, and jumps in the car once you get going
  useEffect(() => {
    let last = window.scrollY;
    let burst = 0;
    let stop;
    let hideTop;
    const onScroll = () => {
      const y = window.scrollY;
      const dy = y - last;
      last = y;
      // The arrow only appears when heading back up, and leaves again unless it is being used
      if (y <= 500 || dy > 3) setShowTop(false);
      else if (dy < -3) setShowTop(true);
      clearTimeout(hideTop);
      hideTop = setTimeout(() => {
        if (!ref.current?.querySelector('.buddy-top:is(:hover, :focus)')) setShowTop(false);
      }, 3000);
      if (Math.abs(dy) > 3) setBubble(null); // never leave it covering a button
      if (prefersStill() || !ref.current) return;
      burst += Math.abs(dy);
      ref.current.style.setProperty('--lean', `${Math.max(-16, Math.min(16, dy * 0.35))}deg`);
      if (dy) ref.current.style.setProperty('--heading', dy > 0 ? '180deg' : '0deg');
      if (burst > 260) setDriving(true);
      clearTimeout(stop);
      stop = setTimeout(() => {
        burst = 0;
        setDriving(false);
        ref.current?.style.setProperty('--lean', '0deg');
      }, 260);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      clearTimeout(stop);
      clearTimeout(hideTop);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  useEffect(() => {
    if (!idle || still) {
      setStep(0);
      return;
    }
    const timer = setTimeout(() => setStep((s) => (s + 1) % STORY.length), STORY[step][1]);
    return () => clearTimeout(timer);
  }, [idle, still, step]);

  // Waits for the scroll to settle, so passing through a section says nothing
  useEffect(() => {
    if (!idle || !LINES[section] || said.current.has(section)) return;
    const timer = setTimeout(() => {
      // One line per visit is enough
      if (!said.current.size && !inMenu()) setBubble(LINES[section]);
      said.current.add(section);
      if (section === 'contact' && !prefersStill()) setParty(true);
    }, 700);
    return () => clearTimeout(timer);
  }, [idle, section]);

  useEffect(() => {
    if (!bubble) return;
    const timer = setTimeout(() => setBubble(null), 5000);
    return () => clearTimeout(timer);
  }, [bubble]);

  useEffect(() => {
    if (!party) return;
    const timer = setTimeout(() => setParty(false), 2400);
    return () => clearTimeout(timer);
  }, [party]);

  // On a phone the open chat covers most of the page, so a tap outside puts it away
  useEffect(() => {
    if (!chatOpen) return;
    const onDown = (e) => {
      if (inMenu() && !e.target.closest('.chat, .buddy')) setChatOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [chatOpen]);

  if (pathname.startsWith('/admin')) return null;

  const openChat = (text) => {
    setBubble(null);
    setChatOpen(true);
    if (text) setQuestion({ text });
  };
  const closeChat = () => {
    setChatOpen(false);
    // inert drops focus, so hand it back to the character
    ref.current?.querySelector('.buddy-body').focus({ preventScroll: true });
  };

  const launch = () => {
    setBubble(null);
    if (prefersStill()) {
      window.scrollTo(0, 0);
      return;
    }
    setLaunching(true);
    playFile('f1_engine');
    setTimeout(() => window.scrollTo(0, 0), 450); // after the car has revved
    setTimeout(() => setLaunching(false), 1700);
  };

  // Drag: follows the pointer, then springs to the nearest side
  const onPointerDown = (e) => {
    if (e.button !== 0 || inMenu()) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, moved: false };
  };
  const onPointerMove = (e) => {
    const d = drag.current;
    if (!d || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (!d.moved && Math.hypot(dx, dy) < 6) return;
    if (!d.moved) {
      d.moved = true;
      setDragging(true);
      setChatOpen(false);
      setBubble(null);
    }
    ref.current.style.transform = `translate(${dx}px, ${dy}px)`;
    ref.current.style.setProperty('--lean', `${Math.max(-30, Math.min(30, e.movementX * 3))}deg`);
  };
  const onPointerUp = () => {
    if (!drag.current?.moved) return;
    const rect = ref.current.getBoundingClientRect();
    setSide(rect.left + rect.width / 2 < window.innerWidth / 2 ? 'left' : 'right');
    setBottom(Math.max(8, Math.min(window.innerHeight - 200, window.innerHeight - rect.bottom)));
    setDragging(false);
    ref.current.style.transform = '';
    ref.current.style.setProperty('--lean', '0deg');
    beep(520, 390);
  };
  const onClick = () => {
    const wasDrag = drag.current?.moved;
    drag.current = null;
    if (wasDrag) return;
    if (chatOpen) closeChat();
    else {
      beep(660, 880);
      openChat();
    }
  };

  let pose = STORY[step][0];
  if (launching || driving) pose = 'drive';
  else if (mood === 'thinking' || party) pose = 'helmet';
  else if (!idle) pose = 'stand';

  const state = [
    'buddy',
    side === 'left' && 'is-left',
    dragging && 'is-dragging',
    launching && 'is-launching',
    driving && !launching && 'is-driving',
    mood !== 'idle' && `is-${mood}`,
    party && 'is-party',
    !chatOpen && !bubble && !dragging && !launching && !driving && !party && 'is-peeking'
  ].filter(Boolean).join(' ');

  return (
    <>
      {launching && <div className="speed-lines" aria-hidden="true" />}
      <div className={side === 'left' ? 'chat-left' : undefined}>
        <HeaganChatbox open={chatOpen} onClose={closeChat} mood={mood} setMood={setMood} question={question} />
      </div>
      <aside
        ref={ref}
        className={state}
        aria-label="Apex, your guide"
        style={bottom !== null && !chatOpen ? { bottom: `min(${bottom}px, calc(100dvh - 200px))` } : undefined}
      >
        {bubble && !chatOpen && (
          <button type="button" className="buddy-bubble" onClick={() => openChat(bubble.ask)}>{bubble.say}</button>
        )}
        {showTop && !chatOpen && !bubble && (
          <button type="button" className="icon-btn buddy-top" onClick={launch} disabled={launching} aria-label="Race back to the top" title="Race back to the top">
            <ArrowUp size={20} />
          </button>
        )}
        <button
          type="button"
          className="buddy-body"
          aria-label={chatOpen ? 'Close chat' : 'Ask me: chat with Apex'}
          title="Tap to chat, or drag me anywhere"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onClick={onClick}
        >
          <span className="buddy-rings" aria-hidden="true"><i /><i /><i /></span>
          <span className="buddy-smoke" aria-hidden="true"><i /><i /><i /><i /></span>
          <span className="buddy-pose">
            {Object.entries(SPRITES).map(([name, file]) => (
              <img key={name} className={`pose-${name} ${pose === name ? 'is-on' : ''}`} src={`/assets/sprites/${file}.webp`} alt="" draggable="false" />
            ))}
          </span>
          <span className="buddy-label" aria-hidden="true">{chatOpen ? 'Close' : 'Ask me'}</span>
        </button>
        {party && <span className="confetti" aria-hidden="true">{CONFETTI.map((style, i) => <i key={i} style={style} />)}</span>}
      </aside>
    </>
  );
}
