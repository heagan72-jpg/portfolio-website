import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRight, ArrowUpRight, Play, X } from 'lucide-react';
import ProjectName from './ProjectName';
import { useProjects } from '../context/ProjectsContext';
import { isWebUrl, plain, roleLine, softwareFirst, thumb } from '../data/links';
import { STORIES, MASCOT, SUMMARY, toneOf } from '../data/stories';
import { sceneProgress, usePhone, useScrollProgress, useStill } from '../hooks';

const imagesOf = (p) => (p.images?.length ? p.images : [p.image]).filter(Boolean);

function Caption({ project, results, children }) {
  return (
    <div className="caption">
      <h3><ProjectName project={project} /></h3>
      <p className="caption-role">{roleLine(project)}</p>
      <p className="caption-text">{plain(project.overview)}</p>
      {results && project.keyResults?.some(Boolean) && (
        <ul className="caption-results">{project.keyResults.filter(Boolean).slice(0, 4).map((r, i) => <li key={r} style={{ '--i': i }}>{r}</li>)}</ul>
      )}
      <div className="btn-row">
        <Link to={`/projects#${project.id}`} className="btn" aria-label={STORIES[project.id] ? `See how I built ${project.name}` : `View ${project.name}`}>{STORIES[project.id] ? 'See how I built it' : 'View project'} <ArrowRight size={20} aria-hidden="true" /></Link>
        {isWebUrl(project.liveUrl) && <a href={project.liveUrl} target="_blank" rel="noreferrer" className="btn btn-quiet" aria-label={`Open ${project.name}`}>Try {project.name} <ArrowUpRight size={20} aria-hidden="true" /></a>}
        {children}
      </div>
    </div>
  );
}

// Screens lie in a tilted stack, stand up to face you, then lift away one by one
function Layers({ project, images }) {
  return (
    <>
      <Caption project={project} results />
      <div className="layers">
        <div className="layers-stack">
          {images.map((src, i) => <img key={i} src={src} alt="" style={{ '--i': i }} />)}
        </div>
      </div>
    </>
  );
}

// Gutly's bathroom wall is its calendar: the mascot hops along and stamps a tile for each day
function Phone({ project, images }) {
  return (
    <>
      <div className="stamps" aria-hidden="true">
        {Array.from({ length: 28 }, (_, i) => <div key={i} style={{ '--i': i }}>{i + 1}<img src={MASCOT} alt="" /></div>)}
      </div>
      <Caption project={project} results />
      <div className="phone">
        <div className="phone-screen">{images.map((src, i) => <img key={i} src={src} alt="" style={{ '--i': i }} />)}</div>
      </div>
      <img className="gut-pal" src={MASCOT} alt="" />
    </>
  );
}

// Two phones start a continent apart and meet, both showing the same moment. The distance is Vancouver to London.
const PAIR = ['home', 'games', 'music', 'room'];
function Pair({ project, images }) {
  return (
    <>
      <Caption project={project} results />
      <div className="pair" aria-hidden="true">
        <p className="pair-far"><span /> km apart</p>
        {['lovi', 'sam'].map((who) => (
          <div key={who} className="phone">
            <div className="phone-screen">{PAIR.map((screen, i) => <img key={screen} src={images[0] && `/assets/lovi/${who}_${screen}.jpg`} alt="" style={{ '--i': i }} />)}</div>
          </div>
        ))}
        <img className="pair-heart" src="/assets/lovi/heart.svg" alt="" />
      </div>
    </>
  );
}

// Curtains part on the film, then photos land on it as postage stamps, like the event's own logo
function Stage({ project, images }) {
  const preview = useRef(null);
  const dialog = useRef(null);
  const film = useRef(null);
  const still = useStill();
  const { video } = project;

  // The silent preview only downloads and plays while it is on screen
  useEffect(() => {
    if (still) return;
    const el = preview.current;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) el.play().catch(() => {});
      else el.pause();
    });
    observer.observe(el);
    return () => { observer.disconnect(); el.pause(); };
  }, [still]);

  return (
    <>
      <Caption project={project}>
        <button type="button" className="btn btn-quiet" onClick={() => { dialog.current.showModal(); film.current.play().catch(() => {}); }}>Watch the film <Play size={20} aria-hidden="true" /></button>
      </Caption>
      <div className="stage" aria-hidden="true">
        <video ref={preview} src={video.preview} poster={video.poster} muted loop playsInline preload="none" tabIndex={-1} />
        <i className="curtain" /><i className="curtain" />
        {images.slice(0, 4).map((src, i) => <div key={i} className="stamp" style={{ '--i': i }}><img src={thumb(src)} alt="" /></div>)}
      </div>
      <dialog ref={dialog} className="film-dialog" aria-label={`${project.name} film`} onClose={() => film.current.pause()}>
        <video ref={film} src={video.src} poster={video.poster} controls playsInline preload="none" />
        <form method="dialog"><button className="btn">Close <X size={20} aria-hidden="true" /></button></form>
      </dialog>
    </>
  );
}

// Photos travel sideways past a title that stretches as it goes
function Film({ project, images }) {
  return (
    <>
      <p className="film-title" aria-hidden="true">{project.name.split(' ')[0]}</p>
      <div className="film-track">
        <Caption project={project} />
        {images.map((src, i) => <img key={i} src={src} alt="" className={i % 3 === 1 ? 'is-low' : ''} />)}
      </div>
    </>
  );
}

// Tall strips that open one after another, like a row of flags
function Strips({ project, images }) {
  return (
    <>
      <Caption project={project} />
      <div className="strips">{images.map((src, i) => <div key={i} style={{ '--i': i }}><img src={src} alt="" /></div>)}</div>
    </>
  );
}

// One fixed frame where each photo wipes over the last
function Flip({ project, images }) {
  return (
    <>
      <div className="flip">{images.map((src, i) => <img key={i} src={src} alt="" style={{ '--i': i }} />)}</div>
      <Caption project={project} />
    </>
  );
}

// Projects added later rotate through the photo scenes
const SCENES = { 'wilyman-kitchen-web': Layers, lovi: Pair, gutly: Phone, spotlight: Film, 'global-carnival': Strips, scds: Flip, 'natal-ppim': Stage };
const PHOTO_SCENES = [Film, Strips, Flip];
const sceneFor = (project, i) => (project.id === 'natal-ppim' && !project.video ? null : SCENES[project.id]) || (project.category === 'software' ? Layers : PHOTO_SCENES[i % 3]);

function Scene({ project, index }) {
  const ref = useRef(null);
  useScrollProgress(ref, sceneProgress);
  // Pictures load two screens early. loading="lazy" would wait until each one shows, and flash empty frames.
  const [near, setNear] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setNear(true); observer.disconnect(); } }, { rootMargin: '200% 0px' });
    observer.observe(ref.current);
    // While a scene is behind the header, the header lets its colour through (see site.css)
    const el = ref.current;
    const behind = new IntersectionObserver(([entry]) => el.classList.toggle('is-behind-header', entry.isIntersecting), { rootMargin: '-32px 0px -90% 0px' });
    behind.observe(el.querySelector('.scene-span'));
    return () => { observer.disconnect(); behind.disconnect(); };
  }, []);
  const images = near ? imagesOf(project) : imagesOf(project).map(() => undefined);
  const Layout = sceneFor(project, index);

  // Tabbing to the link inside a scene brings that scene on screen
  const onFocus = () => {
    const { top, height } = ref.current.getBoundingClientRect();
    if (top > 80 || top + height < window.innerHeight) ref.current.scrollIntoView();
  };

  return (
    <article ref={ref} id={`work-${project.id}`} className={`scene ${toneOf(project.id)}`} style={{ '--n': images.length }} onFocus={onFocus}>
      <i className="scene-span" />
      <div className={`scene-pin ${LAYOUT_CLASS.get(Layout)}`}><Layout project={project} images={images} /></div>
    </article>
  );
}
// Written out because function names are shortened in the production build
const LAYOUT_CLASS = new Map([[Layers, 'pin-layers'], [Pair, 'pin-pair'], [Phone, 'pin-phone'], [Stage, 'pin-stage'], [Film, 'pin-film'], [Strips, 'pin-strips'], [Flip, 'pin-flip']]);

// The project list as a wall: each project's colour and its own pictures. Phone apps show several screens.
const PHONE_APPS = ['lovi', 'gutly'];
function Tile({ project, scene }) {
  const software = project.category === 'software';
  const phones = PHONE_APPS.includes(project.id);
  const inside = (
    <>
      <span className="tile-text">
        <strong><ProjectName project={project} /></strong>
        <span>{SUMMARY[project.id] || roleLine(project)}</span>
      </span>
      <span className={`tile-pics ${phones ? 'is-phones' : software ? 'is-screen' : ''}`}>
        {imagesOf(project).slice(0, phones ? 3 : 1).map((src, i) => <img key={i} src={thumb(src)} alt="" loading="lazy" />)}
      </span>
      {project.id === 'gutly' && <img className="tile-pal" src={MASCOT} alt="" />}
      <span className="tile-go" aria-hidden="true">{scene ? <ArrowDown size={22} /> : <ArrowUpRight size={22} />}</span>
    </>
  );
  const className = `tile ${toneOf(project.id)}`;
  // On a phone the photo projects have no scene, so their tile opens the project itself
  return scene
    ? <button type="button" className={className} onClick={() => document.getElementById(`work-${project.id}`).scrollIntoView()}>{inside}</button>
    : <Link className={className} to={`/projects#${project.id}`}>{inside}</Link>;
}

export default function Work() {
  const projects = softwareFirst(useProjects().projects);
  const phone = usePhone();
  const software = projects.filter((p) => p.category === 'software');
  const scenes = phone ? software : projects;

  return (
    <section id="projects">
      <h2 className="title wrap">Projects</h2>
      <div className="wall">
        {[software, projects.filter((p) => !software.includes(p))].map((row, i) => (
          <ul key={i} className={i ? 'wall-photos' : 'wall-apps'}>
            {row.map((p) => <li key={p.id}><Tile project={p} scene={scenes.includes(p)} /></li>)}
          </ul>
        ))}
      </div>
      {scenes.map((p, i) => <Scene key={p.id} project={p} index={i} />)}
    </section>
  );
}
