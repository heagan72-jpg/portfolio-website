import React, { useState } from 'react';
import ProjectCard from '../components/ProjectCard';
import Footer from '../components/Footer';
import { useProjects } from '../context/ProjectsContext';
import { CATEGORIES, softwareFirst } from '../data/links';

const FILTERS = [{ id: 'all', label: 'All' }, ...CATEGORIES];

export default function Projects() {
  const { projects } = useProjects();
  const [filter, setFilter] = useState('all');
  const matching = (id) => projects.filter((p) => id === 'all' || p.category === id);
  const shown = softwareFirst(matching(filter));

  return (
    <>
      <main id="main" className="wrap projects-page">
        <h1 className="title">Projects</h1>
        <div className="filters" role="group" aria-label="Filter projects">
          {FILTERS.map((f) => (
            <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
              {f.label} ({matching(f.id).length})
            </button>
          ))}
        </div>
        {shown.map((project) => <ProjectCard key={project.id} project={project} />)}
        {shown.length === 0 && <p>No projects here yet. Choose “All” to see the rest.</p>}
      </main>
      <Footer />
    </>
  );
}
