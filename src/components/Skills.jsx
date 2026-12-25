import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { useProjects } from '../context/ProjectsContext';
import { LanguageLogo } from './LanguageLogos';
import { USED_IN, toneOf } from '../data/stories';
import { centreProgress, useScrollProgress } from '../hooks';

// Each name grows to full size as it crosses the middle of the screen
function UsedIn({ ids = [], projects }) {
  const used = projects.filter((p) => ids.includes(p.id));
  if (!ids.length) return null;
  return (
    <p className="skill-used">
      <span className="skill-label">Used in</span>
      {used.map((p) => <Link key={p.id} className={toneOf(p.id)} to={`/projects#${p.id}`}>{p.name}</Link>)}
      {ids.includes('site') && <b>This website</b>}
    </p>
  );
}

export default function Skills() {
  const { languages, projects } = useProjects();
  const ref = useRef(null);
  useScrollProgress(ref, centreProgress, '.skill-word');

  return (
    <section id="skills" className="skills">
      <h2 className="title wrap">Tools I build with</h2>
      <ul ref={ref} className="wrap">
        {languages.map((lang) => (
          <li key={lang.id}>
            <div className="skill-name">
              <LanguageLogo logoKey={lang.logoKey} customUrl={lang.customLogoUrl} className="skill-logo" />
              <span className="skill-word">{lang.name}</span>
            </div>
            <UsedIn ids={USED_IN[lang.logoKey]} projects={projects} />
          </li>
        ))}
      </ul>
    </section>
  );
}
