import React, { useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Sun, Moon, Play, Pause, User, Briefcase, Code2, Mail } from 'lucide-react';
import Signature from './Signature';
import { useTheme } from '../context/ThemeContext';
import { SECTIONS, SECTION_IDS } from '../data/links';
import { pageProgress, setMotion, useActiveSection, useMarker, useScrollProgress, useStill } from '../hooks';

const WATCHED = ['top', ...SECTION_IDS];
const ICONS = { about: User, projects: Briefcase, skills: Code2, contact: Mail };

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const { pathname } = useLocation();
  const still = useStill();
  const motionLabel = still ? 'Turn animation on' : 'Turn animation off';
  const logoRef = useRef(null);
  const section = useActiveSection(WATCHED, pathname);
  const active = pathname === '/projects' && section !== 'contact' ? 'projects' : section;
  const navRef = useRef(null);
  const tabsRef = useRef(null);
  useMarker(navRef, active);
  useMarker(tabsRef, active);
  useScrollProgress(logoRef, pageProgress);
  if (pathname.startsWith('/admin')) return null;

  // On the projects page, Contact stays on that page because the form is there too
  const hrefFor = (id) => (id === 'contact' && pathname === '/projects' ? '/projects#contact' : `/#${id}`);
  const nextTheme = theme === 'dark' ? 'light' : 'dark';

  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      <header className={`site-header ${pathname === '/' && (!section || section === 'top') ? 'is-on-hero' : ''}`}>
        <div className="wrap site-header-row">
          <Link to="/" className="site-logo" aria-label="Wilyman Heagan, home">
            {/* Signs itself as you move down the page */}
            <span ref={logoRef}><Signature ghost /></span>
          </Link>
          <nav ref={navRef} className="site-nav" aria-label="Main">
            {SECTIONS.map(({ id, label }) => (
              <Link key={id} to={hrefFor(id)} aria-current={active === id ? 'true' : undefined}>{label}</Link>
            ))}
          </nav>
          <div className="header-tools">
          <button type="button" onClick={() => setMotion(still)} className="icon-btn" aria-label={motionLabel} title={motionLabel}>
            {still ? <Play size={20} /> : <Pause size={20} />}
          </button>
          <button type="button" onClick={toggleTheme} className="icon-btn" aria-label={`Switch to ${nextTheme} theme`} title={`Switch to ${nextTheme} theme`}>
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          </div>
        </div>
      </header>

      <nav ref={tabsRef} className="tab-bar" aria-label="Main">
        {SECTIONS.map(({ id, label }) => {
          const Icon = ICONS[id];
          return (
            <Link key={id} to={hrefFor(id)} aria-current={active === id ? 'true' : undefined}>
              <Icon size={20} aria-hidden="true" />
              {label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
