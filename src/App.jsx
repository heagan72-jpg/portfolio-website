import React, { lazy, Suspense, useEffect, useRef } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { ProjectsProvider, useProjects } from './context/ProjectsContext';
import Navbar from './components/Navbar';
import MiniFerrariAvatar from './components/MiniFerrariAvatar';
import Home from './pages/Home';
import Projects from './pages/Projects';

// Lazy so visitors never download the CMS or Firebase Auth
const Admin = lazy(() => import('./pages/Admin'));

// Scrolls to #section links. Project ids may only exist once cloud data arrives, so it retries then.
function ScrollToHash() {
  const { pathname, hash, key } = useLocation();
  const { projects } = useProjects();
  const handled = useRef(null);

  useEffect(() => {
    if (handled.current === key) return;
    const target = hash && document.getElementById(decodeURIComponent(hash.slice(1)));
    if (hash && !target) return;
    handled.current = key;
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [pathname, hash, key, projects]);

  return null;
}

export default function App() {
  return (
    <ThemeProvider>
      <ProjectsProvider>
        <Router>
          <div className="min-h-screen theme-bg-main theme-text-main">
            <ScrollToHash />
            <Navbar />
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/projects" element={<Projects />} />
              <Route path="/admin" element={<Suspense fallback={null}><Admin /></Suspense>} />
              {/* Catch-all route redirecting to Home */}
              <Route path="*" element={<Home />} />
            </Routes>
            <MiniFerrariAvatar />
          </div>
        </Router>
      </ProjectsProvider>
    </ThemeProvider>
  );
}
