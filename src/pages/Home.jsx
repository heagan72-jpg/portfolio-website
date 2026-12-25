import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, FileText, MessageCircle } from 'lucide-react';
import Aura from '../components/Aura';
import Footer from '../components/Footer';
import Signature from '../components/Signature';
import Skills from '../components/Skills';
import Work from '../components/Work';
import { useProjects } from '../context/ProjectsContext';
import { CV, thumb } from '../data/links';
import { readingProgress, sceneProgress, useScrollProgress } from '../hooks';

// Where each photo hangs around the flight path: [x, y] in % of half the screen
const SPOTS = [[-62, -38], [58, 34], [-50, 48], [66, -44], [-78, 6], [40, -58], [-34, 62], [80, 8], [-60, -56], [54, 56], [-82, 34], [72, -20], [-44, -60], [36, 62], [-70, 52]];

// Cut out from its background, so the name and the smoke can sit behind it. The admin page's hero photo is not used here.
const PORTRAIT = '/assets/portrait.webp';

// Scrolling flies the camera forward: past the portrait, through the name and the photos, to the statement
function Hero({ home, photos }) {
  const ref = useRef(null);
  useScrollProgress(ref, sceneProgress);

  return (
    <section ref={ref} id="top" className="hero">
      <div className="hero-pin">
        <Aura />
        <div className="space">
          <h1 className="fly" style={{ '--d': 300, '--len': home.nameFirst.length + home.nameLast.length + 1 }}><span>{home.nameFirst}</span> <span>{home.nameLast}</span></h1>
          <div className="fly hero-portrait" style={{ '--d': 0 }}>
            <img src={PORTRAIT} fetchPriority="high" alt={`${home.nameFirst} ${home.nameLast}, seated, looking to the side`} />
            <i className="hero-light" style={{ maskImage: `url(${PORTRAIT})` }} />
          </div>
          <div className="fly hero-sign" style={{ '--d': 60 }}><Signature auto /></div>
          {photos.map((src, i) => (
            <img key={i} className="fly shot" src={thumb(src)} fetchPriority="low" alt="" style={{ '--d': 3000 + i * 170, '--x': SPOTS[i][0], '--y': SPOTS[i][1] }} />
          ))}
          <p className="fly hero-statement" style={{ '--d': 6000 }}><span>I write the software.</span> <span>I take the photos.</span></p>
        </div>
        <div className="hero-foot">
          <p className="hero-role">{home.mainHeadline}</p>
          <p className="hero-status">{home.statusBadgeText}</p>
          <div className="btn-row">
            <Link to="/#projects" className="btn">See my projects <ArrowDown size={20} aria-hidden="true" /></Link>
            <Link to="/#contact" className="btn btn-quiet">Message me <MessageCircle size={20} aria-hidden="true" /></Link>
          </div>
        </div>
      </div>
    </section>
  );
}

function About({ home }) {
  const ref = useRef(null);
  const words = home.bioText.split(/\s+/);
  useScrollProgress(ref, readingProgress);

  return (
    <section id="about" className="about wrap">
      <h2 className="title">About me</h2>
      <div>
        <p ref={ref} className="bio" style={{ '--n': words.length }}>
          {words.map((word, i) => <span key={i} className="lit" style={{ '--i': i }}>{word} </span>)}
        </p>
        <ul className="tags" aria-label="What I do">{home.serviceTags.map((tag) => <li key={tag}>{tag}</li>)}</ul>
        <a href={CV} target="_blank" rel="noreferrer" className="btn about-cv">Open my CV <FileText size={20} aria-hidden="true" /></a>
      </div>
    </section>
  );
}

export default function Home() {
  const { homeContent: home, projects } = useProjects();
  // Take turns between projects, so neighbouring photos come from different events
  const sets = projects.filter((p) => p.category !== 'software').map((p) => p.images || []);
  const photos = Array.from({ length: 6 }, (_, i) => sets.map((s) => s[i])).flat().filter(Boolean).slice(0, SPOTS.length);

  return (
    <>
      <main id="main">
        <Hero home={home} photos={photos} />
        <About home={home} />
        <Work />
        <Skills />
      </main>
      <Footer />
    </>
  );
}
