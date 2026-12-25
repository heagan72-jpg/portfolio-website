import React, { useRef, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { isWebUrl, plain, roleLine } from '../data/links';
import ProjectName from './ProjectName';
import { STORIES, toneOf } from '../data/stories';

export default function ProjectCard({ project }) {
  const images = project.images?.length ? project.images : [project.image].filter(Boolean);
  const software = project.category === 'software';
  const stripRef = useRef(null);
  const [ends, setEnds] = useState({ start: true, end: false });

  // Several tall phone screens fit side by side, so the arrows move by what is visible, not by one picture
  const checkEnds = () => {
    const { scrollLeft, clientWidth, scrollWidth } = stripRef.current;
    const next = { start: scrollLeft < 4, end: scrollLeft + clientWidth > scrollWidth - 4 };
    // Drives the little bar that shows how far along the pictures are
    stripRef.current.parentElement.style.setProperty('--seen', clientWidth / scrollWidth);
    stripRef.current.parentElement.style.setProperty('--at', scrollLeft / scrollWidth);
    setEnds((prev) => (prev.start === next.start && prev.end === next.end ? prev : next));
  };
  const onPicture = (e, i) => {
    const { naturalWidth: w, naturalHeight: h } = e.currentTarget;
    if (i === 0) stripRef.current.classList.toggle('is-tall', w / h < 0.6); // phone screens get more height on a phone
    if (i === 0 && w / h > 1.5) stripRef.current.style.aspectRatio = w / h; // no empty band under wide screens
    checkEnds();
  };
  const move = (way) => stripRef.current.scrollBy({ left: way * stripRef.current.clientWidth * 0.9 });

  return (
    <article id={project.id} className={`project ${toneOf(project.id)}`}>
      <div className="gallery">
        {project.video && <video className="gallery-video" src={project.video.src} poster={project.video.poster} controls preload="none" playsInline aria-label={`${project.name} film`} />}
        <div
          ref={stripRef}
          className="gallery-strip"
          tabIndex={0}
          role="group"
          aria-label={`${project.name} pictures`}
          onScroll={checkEnds}
        >
          {images.map((src, i) => (
            <img key={i} src={src} alt={`${project.name}, picture ${i + 1}`} loading="lazy" onLoad={(e) => onPicture(e, i)} />
          ))}
        </div>
        {!(ends.start && ends.end) && images.length > 1 && (
          <div className="gallery-controls">
            <button type="button" className="icon-btn" onClick={() => move(-1)} disabled={ends.start} aria-label="Previous pictures">
              <ChevronLeft size={20} />
            </button>
            <button type="button" className="icon-btn" onClick={() => move(1)} disabled={ends.end} aria-label="Next pictures">
              <ChevronRight size={20} />
            </button>
            <i className="gallery-bar" />
            <span>{images.length} {software ? 'screens' : 'photos'}</span>
          </div>
        )}
      </div>

      <div className="project-text">
        <h2><ProjectName project={project} /></h2>
        <p className="project-role">{roleLine(project)}</p>
        <p>{plain(project.overview)}</p>
        {(isWebUrl(project.liveUrl) || isWebUrl(project.repoUrl)) && (
          <div className="btn-row">
            {isWebUrl(project.liveUrl) && <a className="btn" href={project.liveUrl} target="_blank" rel="noreferrer">Try {project.name} <ArrowUpRight size={20} aria-hidden="true" /></a>}
            {isWebUrl(project.repoUrl) && <a className="btn btn-quiet" href={project.repoUrl} target="_blank" rel="noreferrer">View code <ArrowUpRight size={20} aria-hidden="true" /></a>}
          </div>
        )}
        {STORIES[project.id]?.map(([title, text]) => <div key={title} className="story"><h3>{title}</h3><p>{text}</p></div>)}
        {project.keyResults?.some(Boolean) && (
          <div className="story">
            <h3>{software ? 'In short' : 'What I did'}</h3>
            <ul className="results">
              {project.keyResults.filter(Boolean).map((r) => <li key={r}>{plain(r)}</li>)}
            </ul>
          </div>
        )}
        {project.techStack?.length > 0 && (
          <div className="story">
            <h3>{software ? 'Built with' : 'Skills I used'}</h3>
            <p>{new Intl.ListFormat('en').format(project.techStack.map((t) => (t === 'PGVG' ? 'Graphic design' : t)).filter((t, i, all) => all.findIndex((x) => x.toLowerCase() === t.toLowerCase()) === i))}</p>
          </div>
        )}
      </div>
    </article>
  );
}
