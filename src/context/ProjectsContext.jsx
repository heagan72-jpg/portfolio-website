import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { isFirebaseConfigured } from '../firebase/settings';
import { 
  projectsData as defaultProjects, 
  codingMasteryData as defaultLanguages 
} from '../data/projectsData';
import { checkSize, newId, withDefaults } from '../services/content';

const ProjectsContext = createContext();

// The database code is the largest part of the site, so it is fetched once the page is showing
const cloud = () => import('../firebase/config');

// Built-in projects added after the cloud database was filled. They show until saved or deleted in the admin page.
const builtInProjects = defaultProjects.filter((p) => ['lovi', 'gutly', 'natal-ppim'].includes(p.id));

const readSaved = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
};
const writeSaved = (key, value) => {
  try {
    if (value) localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error('Browser storage is full:', err);
  }
};

// Resolves once the cloud confirms the change and throws otherwise, so callers never report a failed save as done.
// Without a time limit, Firestore waits forever while offline.
const confirmed = (change) => Promise.race([
  change,
  new Promise((_, reject) => setTimeout(() => reject(Object.assign(new Error('No answer'), { code: 'unavailable' })), 12000))
]);
const saveToCloud = async (folder, id, data) => {
  checkSize(data);
  const { db, doc, setDoc } = await cloud();
  if (db) await confirmed(setDoc(doc(db, folder, id), data));
};
const deleteFromCloud = async (folder, id) => {
  const { db, deleteDoc, doc } = await cloud();
  if (db) await confirmed(deleteDoc(doc(db, folder, id)));
};
const upsert = (list, item) => (list.some((x) => x.id === item.id) ? list.map((x) => (x.id === item.id ? item : x)) : [item, ...list]);

const PROJECTS_STORAGE_KEY = 'heagan_portfolio_projects_v1';
const LANGUAGES_STORAGE_KEY = 'heagan_portfolio_languages_v1';
const HOME_CONTENT_STORAGE_KEY = 'heagan_portfolio_home_content_v1';

export const defaultHomeContent = {
  heroProfileImage: '/assets/hero_pixel.jpg',
  statusBadgeText: 'A software engineering student in Malaysia who builds web apps and films campus events.',
  nameFirst: 'Wilyman',
  nameLast: 'Heagan',
  mainHeadline: 'Software Engineer & Creative Media',
  specialtiesLine: 'C / C++ • WEBSITE MAKER • PGVG',
  serviceTags: [
    'Software Engineering',
    'C & C++',
    'Web Development',
    'Photography & Videography'
  ],
  bioText: "I study software engineering. I build web apps, like a shared home for couples who live far apart and a very honest poop counter. When there's an event on campus, I'm usually behind the camera with the photography and video team."
};

// shortcut: the cloud still holds the first bio and status, so they are swapped here. Remove once new ones are saved in the admin page.
const FIRST_BIO = 'The first bio I ever saved';
const cleanHome = (saved) => {
  const home = { ...defaultHomeContent, ...saved };
  if (home.bioText?.startsWith(FIRST_BIO)) home.bioText = defaultHomeContent.bioText;
  if (home.statusBadgeText === 'OPEN FOR COLLABORATIONS') home.statusBadgeText = defaultHomeContent.statusBadgeText;
  if (!home.serviceTags?.length) home.serviceTags = defaultHomeContent.serviceTags;
  return home;
};

export function ProjectsProvider({ children }) {
  const [isCloudSyncing, setIsCloudSyncing] = useState(false);
  const [cloudStatus, setCloudStatus] = useState(isFirebaseConfigured ? 'connecting' : 'offline');

  // What was saved, from the cloud or this browser's copy of it. null until something has been saved.
  const [savedProjects, setSavedProjects] = useState(() => readSaved(PROJECTS_STORAGE_KEY));
  const [savedLanguages, setSavedLanguages] = useState(() => readSaved(LANGUAGES_STORAGE_KEY));
  const [homeContent, setHomeContent] = useState(() => cleanHome(readSaved(HOME_CONTENT_STORAGE_KEY)));
  const { hidden } = homeContent; // ids of built-in items deleted in the admin page

  const projects = useMemo(() => withDefaults(savedProjects || [], savedProjects ? builtInProjects : defaultProjects, hidden), [savedProjects, hidden]);
  const languages = useMemo(() => withDefaults(savedLanguages || [], defaultLanguages, hidden), [savedLanguages, hidden]);

  useEffect(() => writeSaved(PROJECTS_STORAGE_KEY, savedProjects), [savedProjects]);
  useEffect(() => writeSaved(LANGUAGES_STORAGE_KEY, savedLanguages), [savedLanguages]);
  useEffect(() => writeSaved(HOME_CONTENT_STORAGE_KEY, homeContent), [homeContent]);

  // --- FIRESTORE REALTIME SYNC ---
  useEffect(() => {
    if (!isFirebaseConfigured) {
      setCloudStatus('offline');
      return;
    }

    setCloudStatus('connecting');

    let stopped = false;
    const unsubscribe = [];
    const connect = async () => {
      const { db, collection, doc, onSnapshot } = await cloud();
      if (stopped) return;
      if (!db) { setCloudStatus('offline'); return; }

      // Subscribe to Projects Collection
      const unsubscribeProjects = onSnapshot(
        collection(db, 'projects'),
        (snapshot) => {
          if (!snapshot.empty) {
            const cloudProjects = snapshot.docs.map((docSnap) => ({
              id: docSnap.id,
              ...docSnap.data()
            }));
            setSavedProjects(cloudProjects);
          }
          setCloudStatus('online');
        },
        (err) => {
          console.warn('Firestore projects listener warning:', err.message);
          setCloudStatus('offline');
        }
      );

      // Subscribe to Languages Collection
      const unsubscribeLanguages = onSnapshot(
        collection(db, 'languages'),
        (snapshot) => {
          if (!snapshot.empty) {
            const cloudLanguages = snapshot.docs.map((docSnap) => ({
              id: docSnap.id,
              ...docSnap.data()
            }));
            setSavedLanguages(cloudLanguages);
          }
        },
        (err) => {
          console.warn('Firestore languages listener warning:', err.message);
        }
      );

      // Subscribe to Home Content Document
      const unsubscribeHome = onSnapshot(
        doc(db, 'settings', 'homeContent'),
        (docSnap) => {
          if (docSnap.exists()) {
            setHomeContent(cleanHome(docSnap.data()));
          }
        },
        (err) => {
          console.warn('Firestore homeContent listener warning:', err.message);
        }
      );

      unsubscribe.push(unsubscribeProjects, unsubscribeLanguages, unsubscribeHome);
    };
    connect().catch((err) => {
      console.warn('The cloud code could not be loaded:', err.message);
      setCloudStatus('offline');
    });

    return () => {
      stopped = true;
      unsubscribe.forEach((stop) => stop());
    };
  }, []);

  // Every action below throws when the cloud refuses it. The admin page shows the reason.
  const updateHomeContent = async (changes) => {
    const next = { ...homeContent, ...changes, updatedAt: new Date().toISOString() };
    await saveToCloud('settings', 'homeContent', next);
    setHomeContent(next);
  };
  const resetHomeContentToDefaults = () => updateHomeContent(defaultHomeContent);

  // Remembers that a built-in item was deleted, so it does not come back
  const hideBuiltIn = async (id, builtIn) => {
    if (builtIn.some((item) => item.id === id) && !hidden?.includes(id)) await updateHomeContent({ hidden: [...(hidden || []), id] });
  };

  const saveProject = async (project) => {
    const images = project.images?.length ? project.images : [project.image || '/assets/hero_pixel.jpg'];
    const next = { ...project, image: images[0], images, updatedAt: new Date().toISOString() };
    await saveToCloud('projects', next.id, next);
    setSavedProjects((list) => upsert(list || projects, next));
  };
  const addProject = (project) => saveProject({ ...project, id: newId(project.name, projects) });
  const updateProject = (id, changes) => saveProject({ ...projects.find((p) => p.id === id), ...changes, id });
  const deleteProject = async (id) => {
    await deleteFromCloud('projects', id);
    await hideBuiltIn(id, builtInProjects);
    setSavedProjects((list) => (list || projects).filter((p) => p.id !== id));
  };

  const exportProjectsCode = () => {
    return `export const projectsData = ${JSON.stringify(projects, null, 2)};\n`;
  };

  const saveLanguage = async (language) => {
    const next = { ...language, updatedAt: new Date().toISOString() };
    await saveToCloud('languages', next.id, next);
    setSavedLanguages((list) => upsert(list || languages, next));
  };
  const addLanguage = (language) => {
    const id = newId(language.name, languages);
    return saveLanguage({ ...language, id, logoKey: language.logoKey || id, shortName: language.shortName || language.name });
  };
  const updateLanguage = (id, changes) => saveLanguage({ ...languages.find((l) => l.id === id), ...changes, id });
  const deleteLanguage = async (id) => {
    await deleteFromCloud('languages', id);
    await hideBuiltIn(id, defaultLanguages);
    setSavedLanguages((list) => (list || languages).filter((l) => l.id !== id));
  };

  const exportLanguagesCode = () => {
    return `export const codingMasteryData = ${JSON.stringify(languages, null, 2)};\n`;
  };

  // --- 1-CLICK CLOUD SEEDING ---
  // Uploads all current projects and skills into Firestore in 1 atomic batch
  const seedDefaultDataToFirebase = async () => {
    const { db, doc, writeBatch } = await cloud();
    if (!db) {
      throw new Error('Firebase is not configured yet.');
    }

    setIsCloudSyncing(true);
    try {
      const batch = writeBatch(db);

      projects.forEach((proj) => {
        const docRef = doc(db, 'projects', proj.id);
        batch.set(docRef, { ...proj, updatedAt: new Date().toISOString() });
      });

      languages.forEach((lang) => {
        const docRef = doc(db, 'languages', lang.id);
        batch.set(docRef, { ...lang, updatedAt: new Date().toISOString() });
      });

      await confirmed(batch.commit());
      setIsCloudSyncing(false);
      return { success: true, count: projects.length + languages.length };
    } catch (err) {
      setIsCloudSyncing(false);
      throw err;
    }
  };

  return (
    <ProjectsContext.Provider
      value={{
        // Projects
        projects,
        addProject,
        updateProject,
        deleteProject,
        exportProjectsCode,

        // Languages
        languages,
        addLanguage,
        updateLanguage,
        deleteLanguage,
        exportLanguagesCode,

        // Home Content
        homeContent,
        updateHomeContent,
        resetHomeContentToDefaults,

        // Cloud & Firebase state
        isFirebaseConfigured,
        cloudStatus,
        isCloudSyncing,
        seedDefaultDataToFirebase,
        uploadImageToStorage: async (...args) => (await cloud()).uploadImageToStorage(...args)
      }}
    >
      {children}
    </ProjectsContext.Provider>
  );
}

export function useProjects() {
  const context = useContext(ProjectsContext);
  if (!context) {
    throw new Error('useProjects must be used within a ProjectsProvider');
  }
  return context;
}
