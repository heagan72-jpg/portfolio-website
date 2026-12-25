import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { 
  Plus, Edit3, Trash2, Image as ImageIcon, Upload, Check, Copy, 
  RotateCcw, Download, X, ArrowLeft, Layers, Cpu, Search, 
  ExternalLink, Lock, Unlock, AlertCircle, Eye, EyeOff, Shield, Star,
  Cloud, Database, RefreshCw, BookOpen, Key, Loader2, Layout
} from 'lucide-react';
import { useProjects } from '../context/ProjectsContext';
import { saveError } from '../services/content';
import { LanguageLogo } from '../components/LanguageLogos';
import { 
  getStoredFirebaseConfig, 
  saveStoredFirebaseConfig, 
  clearStoredFirebaseConfig
} from '../firebase/settings';
import { app } from '../firebase/config';
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  reauthenticateWithCredential,
  updatePassword,
  EmailAuthProvider
} from 'firebase/auth';

const auth = app ? getAuth(app) : null;

const authErrorMessage = (err) => ({
  'auth/invalid-credential': 'Incorrect email or password.',
  'auth/invalid-email': 'Enter a valid email address.',
  'auth/too-many-requests': 'Too many attempts. Please wait and try again.',
  'auth/network-request-failed': 'Network error. Check your connection.'
}[err.code] || err.message);

export default function Admin() {
  const { 
    projects, 
    addProject, 
    updateProject, 
    deleteProject, 
    exportProjectsCode,

    languages,
    addLanguage,
    updateLanguage,
    deleteLanguage,
    exportLanguagesCode,

    homeContent,
    updateHomeContent,
    resetHomeContentToDefaults,

    isFirebaseConfigured,
    cloudStatus,
    isCloudSyncing,
    seedDefaultDataToFirebase,
    uploadImageToStorage
  } = useProjects();

  // --- FIREBASE AUTHENTICATION GATE ---
  // This only hides the UI; firestore.rules and database.rules.json enforce who can write.
  const [user, setUser] = useState(auth ? undefined : null); // undefined = still restoring the session
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');

  useEffect(() => (auth ? onAuthStateChanged(auth, setUser) : undefined), []);

  // Change Password Modal State
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);
  const [oldPasswordInput, setOldPasswordInput] = useState('');
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [changePasswordError, setChangePasswordError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!auth) {
      setAuthError('Firebase is not configured.');
      return;
    }
    try {
      await signInWithEmailAndPassword(auth, emailInput.trim(), passwordInput);
      setAuthError('');
      setPasswordInput('');
    } catch (err) {
      setAuthError(authErrorMessage(err));
    }
  };

  const handleLogout = () => signOut(auth);

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPasswordInput !== confirmPasswordInput) {
      setChangePasswordError('New passwords do not match.');
      return;
    }
    if (newPasswordInput.length < 12) {
      setChangePasswordError('New password must be at least 12 characters.');
      return;
    }

    try {
      await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, oldPasswordInput));
      await updatePassword(user, newPasswordInput);
      showToast('Admin password updated!');
      setIsChangePasswordOpen(false);
      setOldPasswordInput('');
      setNewPasswordInput('');
      setConfirmPasswordInput('');
      setChangePasswordError('');
    } catch (err) {
      setChangePasswordError(authErrorMessage(err));
    }
  };

  // --- TOAST NOTIFICATION ---
  const [toast, setToast] = useState(null); // { text, failed }
  const toastTimer = useRef(0);
  const showToast = (text, failed = false) => {
    clearTimeout(toastTimer.current);
    setToast({ text, failed });
    toastTimer.current = setTimeout(() => setToast(null), failed ? 9000 : 3500);
  };

  // Runs a change and only reports success once it is really saved. Returns false if it failed.
  const [isSaving, setIsSaving] = useState(false);
  const save = async (change, message) => {
    setIsSaving(true);
    try {
      await change();
      showToast(message);
      return true;
    } catch (err) {
      console.error('Save failed:', err);
      showToast(saveError(err), true);
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  // --- TABS & SEARCH ---
  const [activeTab, setActiveTab] = useState('projects'); // 'projects' or 'languages'
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  // --- FIREBASE MODAL STATE ---
  const [isFirebaseModalOpen, setIsFirebaseModalOpen] = useState(false);
  const [firebaseModalTab, setFirebaseModalTab] = useState('connect'); // 'connect' | 'tutorial'
  const [firebaseForm, setFirebaseForm] = useState(getStoredFirebaseConfig());
  const [isSyncingData, setIsSyncingData] = useState(false);

  // --- PROJECT MODAL STATE ---
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [editingProjectId, setEditingProjectId] = useState(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  const initialProjectForm = {
    name: '',
    subtitle: '',
    category: 'software',
    yearRole: '',
    liveUrl: '',
    repoUrl: '',
    overview: '',
    keyResults: [''],
    techStack: [],
    images: []
  };

  const [projectForm, setProjectForm] = useState(initialProjectForm);
  const [tagInput, setTagInput] = useState('');
  const [urlInput, setUrlInput] = useState('');

  // --- LANGUAGE MODAL STATE ---
  const [isLangModalOpen, setIsLangModalOpen] = useState(false);
  const [editingLangId, setEditingLangId] = useState(null);

  const initialLangForm = {
    name: '',
    shortName: '',
    tag: 'Systems',
    logoKey: 'c',
    customLogoUrl: ''
  };

  const [langForm, setLangForm] = useState(initialLangForm);
  const [customLogoInput, setCustomLogoInput] = useState('');

  // --- HOME SCREEN EDITOR STATE ---
  // Unsaved typing is kept apart, so an update or refusal from the cloud never replaces it
  const [homeEdits, setHomeEdits] = useState(null);
  const homeForm = homeEdits || homeContent;
  const setHomeForm = (next) => setHomeEdits((edits) => (typeof next === 'function' ? next(edits || homeContent) : next));
  const [isUploadingHeroPhoto, setIsUploadingHeroPhoto] = useState(false);
  const [newServiceTagInput, setNewServiceTagInput] = useState('');

  const handleSaveHomeScreen = async (e) => {
    e.preventDefault();
    if (await save(() => updateHomeContent(homeForm), 'Home screen saved')) setHomeEdits(null);
  };

  // Bulletproof image reader & compressor: converts any device photo to an ultra-compact web image (< 40KB)
  const compressImage = (file, maxWidth = 800, quality = 0.65) => {
    return new Promise((resolve) => {
      // 3-second safety timeout so it NEVER hangs forever
      const timeoutId = setTimeout(() => {
        console.warn('Image processing timeout reached, falling back to direct read');
        const fallbackReader = new FileReader();
        fallbackReader.onload = (e) => resolve(e.target.result);
        fallbackReader.onerror = () => resolve(null);
        fallbackReader.readAsDataURL(file);
      }, 3000);

      try {
        const reader = new FileReader();
        reader.onload = (readerEvent) => {
          const img = new Image();
          img.onload = () => {
            clearTimeout(timeoutId);
            try {
              let width = img.width;
              let height = img.height;

              if (width > maxWidth) {
                height = Math.round((height * maxWidth) / width);
                width = maxWidth;
              }

              const canvas = document.createElement('canvas');
              canvas.width = width;
              canvas.height = height;
              const ctx = canvas.getContext('2d');
              ctx.drawImage(img, 0, 0, width, height);

              const dataUrl = canvas.toDataURL('image/jpeg', quality);
              resolve(dataUrl);
            } catch (err) {
              console.warn('Canvas export error:', err);
              resolve(readerEvent.target.result);
            }
          };
          img.onerror = () => {
            clearTimeout(timeoutId);
            resolve(readerEvent.target.result);
          };
          img.src = readerEvent.target.result;
        };
        reader.onerror = () => {
          clearTimeout(timeoutId);
          resolve(null);
        };
        reader.readAsDataURL(file);
      } catch (err) {
        clearTimeout(timeoutId);
        console.error('File read error:', err);
        resolve(null);
      }
    });
  };

  const handleHeroPhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    const inputElement = e.target;
    if (!file) return;

    setIsUploadingHeroPhoto(true);
    showToast(`Processing ${file.name}...`);

    try {
      const compressed = await compressImage(file, 900, 0.7);
      if (compressed) {
        setHomeForm((prev) => ({ ...prev, heroProfileImage: compressed }));
        showToast('Photo ready. Press Save Home Screen to keep it.');
      }
    } catch (err) {
      console.error('Hero photo upload error:', err);
      showToast('Error uploading photo');
    } finally {
      if (inputElement) inputElement.value = '';
      setIsUploadingHeroPhoto(false);
    }
  };

  const handleAddServiceTag = () => {
    const trimmed = newServiceTagInput.trim();
    if (!trimmed) return;
    if ((homeForm.serviceTags || []).includes(trimmed)) return;
    setHomeForm((prev) => ({
      ...prev,
      serviceTags: [...(prev.serviceTags || []), trimmed]
    }));
    setNewServiceTagInput('');
  };

  const handleRemoveServiceTag = (tagToRemove) => {
    setHomeForm((prev) => ({
      ...prev,
      serviceTags: (prev.serviceTags || []).filter((t) => t !== tagToRemove)
    }));
  };

  // --- EXPORT MODAL STATE ---
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [exportType, setExportType] = useState('projects');
  const [copied, setCopied] = useState(false);

  // --- DELETE CONFIRMATION MODAL STATE ---
  const [deleteConfirmTarget, setDeleteConfirmTarget] = useState(null); // { type, id, name }

  // ==================== PROJECT HANDLERS ====================
  const handleOpenNewProject = () => {
    setEditingProjectId(null);
    setProjectForm(initialProjectForm);
    setIsProjectModalOpen(true);
  };

  const handleOpenEditProject = (project) => {
    setEditingProjectId(project.id);
    setProjectForm({
      name: project.name || '',
      subtitle: project.subtitle || '',
      category: project.category || 'software',
      yearRole: project.yearRole || '',
      liveUrl: project.liveUrl || '',
      repoUrl: project.repoUrl || '',
      overview: project.overview || '',
      keyResults: project.keyResults && project.keyResults.length > 0 ? project.keyResults : [''],
      techStack: project.techStack || [],
      images: project.images || (project.image ? [project.image] : [])
    });
    setIsProjectModalOpen(true);
  };


  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const inputElement = e.target;
    setIsUploadingImage(true);

    try {
      for (const file of files) {
        showToast(`Processing ${file.name}...`);
        const processedData = await compressImage(file);

        if (processedData) {
          // Immediately show image in UI gallery
          setProjectForm((prev) => ({
            ...prev,
            images: [...prev.images, processedData]
          }));
          showToast(`Added ${file.name}. Save the project to keep it.`);
        }
      }
    } catch (err) {
      console.error('File upload error:', err);
      showToast('Error processing file');
    } finally {
      if (inputElement) inputElement.value = '';
      setIsUploadingImage(false);
    }
  };

  const handleAddImageUrl = (e) => {
    e.preventDefault();
    if (!urlInput.trim()) return;
    setProjectForm((prev) => ({
      ...prev,
      images: [...prev.images, urlInput.trim()]
    }));
    setUrlInput('');
    showToast('Image URL added!');
  };

  const handleRemoveImage = (indexToRemove) => {
    setProjectForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, idx) => idx !== indexToRemove)
    }));
  };

  const handleSetPrimaryImage = (indexToPrimary) => {
    setProjectForm((prev) => {
      const targetImg = prev.images[indexToPrimary];
      const rest = prev.images.filter((_, idx) => idx !== indexToPrimary);
      return {
        ...prev,
        images: [targetImg, ...rest]
      };
    });
    showToast('Set as cover image');
  };

  const handleKeyResultChange = (index, value) => {
    const updated = [...projectForm.keyResults];
    updated[index] = value;
    setProjectForm({ ...projectForm, keyResults: updated });
  };

  const handleAddKeyResult = () => {
    setProjectForm({ ...projectForm, keyResults: [...projectForm.keyResults, ''] });
  };

  const handleRemoveKeyResult = (index) => {
    setProjectForm({
      ...projectForm,
      keyResults: projectForm.keyResults.filter((_, idx) => idx !== index)
    });
  };

  const handleAddTag = (e) => {
    e.preventDefault();
    const trimmed = tagInput.trim().replace(/^#/, '');
    if (!trimmed || projectForm.techStack.includes(trimmed)) return;
    setProjectForm({
      ...projectForm,
      techStack: [...projectForm.techStack, trimmed]
    });
    setTagInput('');
  };

  const handleRemoveTag = (tagToRemove) => {
    setProjectForm({
      ...projectForm,
      techStack: projectForm.techStack.filter((t) => t !== tagToRemove)
    });
  };

  const handleSaveProject = async (e) => {
    e.preventDefault();
    if (!projectForm.name.trim()) return;
    if (isUploadingImage) return;

    const filteredImages = (projectForm.images || []).filter(Boolean);
    const coverImage = filteredImages.length > 0 ? filteredImages[0] : '/assets/hero_pixel.jpg';

    const payload = {
      ...projectForm,
      keyResults: projectForm.keyResults.filter((r) => r.trim().length > 0),
      image: coverImage,
      images: filteredImages
    };

    const saved = await save(
      () => (editingProjectId ? updateProject(editingProjectId, payload) : addProject(payload)),
      `Saved "${payload.name}"`
    );
    if (saved) setIsProjectModalOpen(false); // stays open on failure, so nothing typed is lost
  };

  const handleRequestDeleteProject = (project) => {
    setDeleteConfirmTarget({
      type: 'project',
      id: project.id,
      name: project.name
    });
  };

  const handleConfirmDelete = async () => {
    if (!deleteConfirmTarget) return;
    const { type, id, name } = deleteConfirmTarget;
    setDeleteConfirmTarget(null);

    await save(() => (type === 'project' ? deleteProject(id) : deleteLanguage(id)), `Deleted "${name}"`);
  };

  // ==================== LANGUAGE HANDLERS ====================
  const handleOpenNewLanguage = () => {
    setEditingLangId(null);
    setLangForm(initialLangForm);
    setCustomLogoInput('');
    setIsLangModalOpen(true);
  };

  const handleOpenEditLanguage = (lang) => {
    setEditingLangId(lang.id);
    setLangForm({
      name: lang.name || '',
      shortName: lang.shortName || lang.name || '',
      tag: lang.tag || 'Systems',
      logoKey: lang.logoKey || 'c',
      customLogoUrl: lang.customLogoUrl || ''
    });
    setCustomLogoInput(lang.customLogoUrl || '');
    setIsLangModalOpen(true);
  };

  const handleCustomLogoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (isFirebaseConfigured) {
      try {
        showToast('Uploading custom icon to Cloud Storage...');
        const url = await uploadImageToStorage(file, 'skills');
        setLangForm((prev) => ({ ...prev, customLogoUrl: url }));
        setCustomLogoInput(url);
        showToast('Icon uploaded to Cloud Storage!');
        return;
      } catch (err) {
        console.warn('Storage upload error, falling back to local compression:', err);
      }
    }

    const compressed = await compressImage(file, 256, 0.9);
    if (compressed) {
      setLangForm((prev) => ({ ...prev, customLogoUrl: compressed }));
      setCustomLogoInput(compressed);
    }
  };

  const handleSaveLanguage = async (e) => {
    e.preventDefault();
    if (!langForm.name.trim()) return;

    const payload = {
      ...langForm,
      customLogoUrl: customLogoInput.trim() || null
    };

    const saved = await save(
      () => (editingLangId ? updateLanguage(editingLangId, payload) : addLanguage(payload)),
      `Saved "${payload.name}"`
    );
    if (saved) setIsLangModalOpen(false);
  };

  const handleRequestDeleteLanguage = (lang) => {
    setDeleteConfirmTarget({
      type: 'language',
      id: lang.id,
      name: lang.name
    });
  };

  // ==================== CLOUD SYNC HANDLER ====================
  const handleSeedToCloud = async () => {
    if (!isFirebaseConfigured) {
      showToast('Please configure your Firebase keys first');
      return;
    }

    setIsSyncingData(true);
    try {
      const result = await seedDefaultDataToFirebase();
      showToast(`Successfully uploaded ${result.count} items to Firebase Cloud!`);
    } catch (err) {
      console.error(err);
      showToast(saveError(err), true);
    } finally {
      setIsSyncingData(false);
    }
  };

  const handleSaveFirebaseConfig = (e) => {
    e.preventDefault();
    saveStoredFirebaseConfig(firebaseForm);
  };

  // ==================== FILTERED ITEMS ====================
  const filteredProjects = projects.filter((p) => {
    const matchesCategory = categoryFilter === 'all' || p.category === categoryFilter;
    const matchesSearch = 
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.subtitle && p.subtitle.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (p.techStack && p.techStack.some(t => t.toLowerCase().includes(searchQuery.toLowerCase())));
    return matchesCategory && matchesSearch;
  });

  const softwareProjectsCount = projects.filter(p => p.category === 'software').length;
  const creativeProjectsCount = projects.filter(p => p.category === 'creative').length;

  // ==================== PASSWORD GATE SCREEN ====================
  if (user === undefined) return null;

  if (!user) {
    return (
      <div className="min-h-screen theme-bg-main theme-text-main flex items-center justify-center p-4 retro-grid-bg">
        <div className="w-full max-w-md theme-bg-card rounded-[24px] border theme-border-strong p-7 sm:p-8 retro-card shadow-2xl space-y-6">
          <div className="flex items-center space-x-3.5 pb-4 border-b theme-border-subtle">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center border border-emerald-500/20 shadow-xs">
              <Shield size={20} />
            </div>
            <div>
              <h1 className="text-lg font-bold theme-text-main">Admin Access</h1>
              <p className="text-xs theme-text-sub">Sign in to unlock Porto Editor</p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="adminEmail" className="block text-[11px] font-semibold theme-text-sub mb-1.5 uppercase tracking-wider font-mono">
                Email
              </label>
              <input
                id="adminEmail"
                type="email"
                required
                autoFocus
                autoComplete="username"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                className="w-full bg-transparent border theme-border-strong rounded-xl px-4 py-2.5 text-sm theme-text-main focus:outline-none focus:ring-2 focus:ring-emerald-500/30 font-sans"
              />
            </div>

            <div>
              <label htmlFor="adminPassword" className="block text-[11px] font-semibold theme-text-sub mb-1.5 uppercase tracking-wider font-mono">
                Password
              </label>
              <div className="relative">
                <input
                  id="adminPassword"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  placeholder="Enter admin password..."
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  className="w-full bg-transparent border theme-border-strong rounded-xl pl-4 pr-11 py-2.5 text-sm theme-text-main placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 font-sans"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:theme-text-main transition-colors p-1 cursor-pointer"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {authError && (
              <p className="text-xs text-rose-500 flex items-center space-x-1.5 font-medium bg-rose-500/10 border border-rose-500/20 p-2.5 rounded-lg">
                <AlertCircle size={14} className="flex-shrink-0" />
                <span>{authError}</span>
              </p>
            )}

            <button
              type="submit"
              className="retro-btn w-full py-2.5 rounded-xl text-sm font-bold cursor-pointer inline-flex items-center justify-center space-x-2 shadow-sm"
            >
              <Unlock size={16} />
              <span>Unlock</span>
            </button>
          </form>

          <div className="mt-4 pt-3 border-t theme-border-subtle text-center">
            <Link
              to="/"
              className="text-xs font-medium theme-text-sub hover:theme-text-main inline-flex items-center space-x-1"
            >
              <ArrowLeft size={13} />
              <span>Return to Public Website</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ==================== AUTHENTICATED DASHBOARD ====================
  return (
    <div className="min-h-screen theme-bg-main theme-text-main transition-colors duration-300 retro-grid-bg pb-20">
      
      {/* Toast Notification */}
      {toast && (
        <div role={toast.failed ? 'alert' : 'status'} className={`fixed top-6 right-6 left-6 sm:left-auto sm:max-w-md z-[100] px-5 py-3 rounded-xl text-white text-sm font-semibold flex items-center space-x-2 shadow-xl ${toast.failed ? 'bg-red-800' : 'bg-emerald-800'}`}>
          {toast.failed ? <AlertCircle size={16} className="flex-shrink-0" /> : <Check size={16} className="flex-shrink-0" />}
          <span>{toast.text}</span>
        </div>
      )}

      {/* Top Header */}
      <header className="sticky top-0 z-40 theme-bg-nav backdrop-blur-md border-b theme-border-subtle py-3 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-500 text-black flex items-center justify-center font-bold text-xs shadow-xs">
              HW
            </div>
            <span className="font-bold text-base theme-text-main">Porto Editor</span>
          </div>

          <div className="flex items-center space-x-2">
            {/* Simple Firebase Status Button */}
            <button
              onClick={() => setIsFirebaseModalOpen(true)}
              className="px-3 py-1.5 rounded-lg border theme-border-strong text-xs font-mono font-medium hover:theme-bg-box transition-colors inline-flex items-center space-x-1.5 cursor-pointer"
            >
              <span className={`w-2 h-2 rounded-full ${cloudStatus === 'online' ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
              <span>{cloudStatus === 'online' ? 'Firebase Live' : 'Firebase'}</span>
            </button>

            {/* View Site Button */}
            <Link
              to="/"
              className="px-3 py-1.5 rounded-lg border theme-border-strong text-xs font-medium hover:theme-bg-box transition-colors inline-flex items-center space-x-1"
            >
              <span>View Site</span>
              <ExternalLink size={12} />
            </Link>

            {/* Password Button */}
            <button
              onClick={() => setIsChangePasswordOpen(true)}
              title="Change Password"
              className="p-2 rounded-lg border theme-border-strong hover:theme-bg-box text-xs theme-text-sub hover:theme-text-main transition-colors cursor-pointer"
            >
              <Key size={14} />
            </button>

            {/* Logout Button */}
            <button
              onClick={handleLogout}
              title="Logout"
              className="p-2 rounded-lg border theme-border-strong hover:theme-bg-box text-xs theme-text-sub hover:text-rose-400 transition-colors cursor-pointer"
            >
              <Lock size={14} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        
        {/* Navigation Tabs Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b theme-border-subtle pb-4">
          <div className="flex items-center space-x-1 p-1 rounded-xl bg-black/30 border theme-border-strong w-fit">
            <button
              onClick={() => setActiveTab('projects')}
              className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                activeTab === 'projects'
                  ? 'bg-emerald-500 text-black font-bold shadow-xs'
                  : 'theme-text-sub hover:theme-text-main'
              }`}
            >
              Projects ({projects.length})
            </button>

            <button
              onClick={() => setActiveTab('languages')}
              className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                activeTab === 'languages'
                  ? 'bg-emerald-500 text-black font-bold shadow-xs'
                  : 'theme-text-sub hover:theme-text-main'
              }`}
            >
              Skills ({languages.length})
            </button>

            <button
              onClick={() => setActiveTab('home')}
              className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                activeTab === 'home'
                  ? 'bg-emerald-500 text-black font-bold shadow-xs'
                  : 'theme-text-sub hover:theme-text-main'
              }`}
            >
              Home Screen
            </button>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center space-x-2">
            {activeTab === 'projects' ? (
              <button
                onClick={handleOpenNewProject}
                className="retro-btn px-4 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center space-x-1.5 cursor-pointer"
              >
                <Plus size={16} />
                <span>Add Project</span>
              </button>
            ) : activeTab === 'languages' ? (
              <button
                onClick={handleOpenNewLanguage}
                className="retro-btn px-4 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center space-x-1.5 cursor-pointer"
              >
                <Plus size={16} />
                <span>Add Skill</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={isSaving}
                onClick={handleSaveHomeScreen}
                className="retro-btn px-5 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center space-x-1.5 cursor-pointer"
              >
                <Check size={16} />
                <span>{isSaving ? 'Saving…' : 'Save Home Screen'}</span>
              </button>
            )}

            <button
              onClick={() => {
                setExportType(activeTab === 'languages' ? 'languages' : 'projects');
                setIsExportOpen(true);
              }}
              title="Export changes to code file"
              className="px-3.5 py-2 rounded-xl border theme-border-strong theme-bg-card hover:theme-bg-box text-xs font-semibold theme-text-main transition-colors inline-flex items-center space-x-1.5 cursor-pointer"
            >
              <Download size={14} />
              <span className="hidden sm:inline">Export</span>
            </button>
          </div>
        </div>

        {/* ======================================================== */}
        {/* TAB 1: PROJECTS DIRECTORY */}
        {/* ======================================================== */}
        {activeTab === 'projects' && (
          <div className="space-y-6">
            
            {/* Search & Filter Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="relative flex-1 max-w-md">
                <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
                <input
                  type="text"
                  placeholder="Search by name, role, or tech tag..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-transparent border theme-border-strong rounded-xl pl-10 pr-4 py-2 text-xs sm:text-sm theme-text-main placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setCategoryFilter('all')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer border ${
                    categoryFilter === 'all'
                      ? 'theme-bg-main theme-border-strong theme-text-main font-bold'
                      : 'border-transparent theme-text-sub hover:theme-text-main'
                  }`}
                >
                  All ({projects.length})
                </button>
                <button
                  onClick={() => setCategoryFilter('software')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer border ${
                    categoryFilter === 'software'
                      ? 'theme-bg-main theme-border-strong text-emerald-500 font-bold'
                      : 'border-transparent theme-text-sub hover:theme-text-main'
                  }`}
                >
                  Software ({softwareProjectsCount})
                </button>
                <button
                  onClick={() => setCategoryFilter('creative')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer border ${
                    categoryFilter === 'creative'
                      ? 'theme-bg-main theme-border-strong text-amber-500 font-bold'
                      : 'border-transparent theme-text-sub hover:theme-text-main'
                  }`}
                >
                  Creative ({creativeProjectsCount})
                </button>
              </div>
            </div>

            {/* Projects Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProjects.map((project) => {
                const coverImage = (project.images && project.images[0]) || project.image || '/assets/hero_pixel.jpg';

                return (
                  <div
                    key={project.id}
                    className="theme-bg-card rounded-2xl border theme-border-strong retro-card overflow-hidden flex flex-col justify-between group shadow-sm"
                  >
                    {/* Project Image Preview */}
                    <div className="relative aspect-[16/10] bg-black overflow-hidden border-b theme-border-subtle">
                      <img
                        src={coverImage}
                        alt={project.name}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = '/assets/project_1.jpg';
                        }}
                        className="w-full h-full object-cover object-center group-hover:scale-102 transition-transform duration-300"
                      />
                      <div className="absolute top-3 right-3 bg-black/70 backdrop-blur-md px-2.5 py-1 rounded-full text-[10px] font-mono font-bold text-white border border-white/20">
                        {project.images ? `${project.images.length} photos` : '1 photo'}
                      </div>
                      <div className="absolute bottom-3 left-3">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase ${
                          project.category === 'software'
                            ? 'bg-emerald-500 text-black'
                            : 'bg-amber-500 text-black'
                        }`}>
                          {project.category}
                        </span>
                      </div>
                    </div>

                    {/* Content Details */}
                    <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-bold text-lg theme-text-main line-clamp-1">{project.name}</h3>
                          <span className="text-xs font-mono font-bold theme-text-sub whitespace-nowrap">{project.yearRole}</span>
                        </div>
                        {project.subtitle && (
                          <p className="text-xs font-medium theme-text-sub mt-0.5 line-clamp-1">{project.subtitle}</p>
                        )}
                        <p className="text-xs theme-text-sub mt-2.5 line-clamp-2 leading-relaxed">
                          {project.overview}
                        </p>
                      </div>

                      {/* Tech Stack Chips */}
                      {project.techStack && project.techStack.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-2">
                          {project.techStack.slice(0, 4).map((tech, tIdx) => (
                            <span key={tIdx} className="px-2 py-0.5 rounded text-[10px] font-mono border theme-border-strong theme-bg-main theme-text-sub">
                              #{tech}
                            </span>
                          ))}
                          {project.techStack.length > 4 && (
                            <span className="text-[10px] font-mono theme-text-sub">
                              +{project.techStack.length - 4} more
                            </span>
                          )}
                        </div>
                      )}

                      {/* Card Action Buttons */}
                      <div className="pt-4 border-t theme-border-subtle flex items-center justify-between gap-2">
                        <Link
                          to={`/projects#${project.id}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs font-medium theme-text-sub hover:theme-text-main inline-flex items-center space-x-1"
                        >
                          <Eye size={13} />
                          <span>View Live</span>
                        </Link>

                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleOpenEditProject(project)}
                            className="px-3 py-1.5 rounded-lg border theme-border-strong theme-bg-main hover:theme-bg-box text-xs font-semibold theme-text-main cursor-pointer inline-flex items-center space-x-1 transition-colors"
                          >
                            <Edit3 size={13} />
                            <span>Edit</span>
                          </button>
                          <button
                            onClick={() => handleRequestDeleteProject(project)}
                            className="p-1.5 rounded-lg border theme-border-strong theme-bg-main hover:bg-rose-500/10 text-xs theme-text-sub hover:text-rose-500 cursor-pointer transition-colors"
                            title="Delete project"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 2: SKILLS & TECH STACK */}
        {/* ======================================================== */}
        {activeTab === 'languages' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {languages.map((lang) => (
                <div
                  key={lang.id}
                  className="theme-bg-card rounded-2xl border theme-border-strong retro-card p-5 flex flex-col justify-between space-y-4 shadow-sm"
                >
                  <div className="flex items-start space-x-3.5">
                    <div className="w-12 h-12 rounded-xl border theme-border-strong theme-bg-main flex items-center justify-center flex-shrink-0 p-2 shadow-xs">
                      <LanguageLogo logoKey={lang.logoKey} customUrl={lang.customLogoUrl} className="w-full h-full object-contain" />
                    </div>
                    <div>
                      <h3 className="font-bold text-base theme-text-main">{lang.name}</h3>
                      <p className="text-xs font-mono font-bold text-amber-500">{lang.tag || 'Systems'}</p>
                      <p className="text-[11px] font-mono theme-text-sub mt-0.5">Icon: {lang.logoKey || 'custom'}</p>
                    </div>
                  </div>

                  <div className="pt-3 border-t theme-border-subtle flex items-center justify-end space-x-2">
                    <button
                      onClick={() => handleOpenEditLanguage(lang)}
                      className="px-3 py-1.5 rounded-lg border theme-border-strong theme-bg-main hover:theme-bg-box text-xs font-semibold theme-text-main cursor-pointer inline-flex items-center space-x-1"
                    >
                      <Edit3 size={13} />
                      <span>Edit</span>
                    </button>
                    <button
                      onClick={() => handleRequestDeleteLanguage(lang)}
                      className="p-1.5 rounded-lg border theme-border-strong theme-bg-main hover:bg-rose-500/10 text-xs theme-text-sub hover:text-rose-500 cursor-pointer"
                      title="Delete skill"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 3: HOME SCREEN CONTENT EDITOR */}
        {/* ======================================================== */}
        {activeTab === 'home' && (
          <div className="max-w-4xl space-y-6">
            <form onSubmit={handleSaveHomeScreen} className="space-y-6">
              
              {/* Profile Photo Editor */}
              <div className="p-6 rounded-2xl border theme-border-strong theme-bg-card space-y-4">
                <div className="flex items-center justify-between border-b theme-border-subtle pb-3">
                  <div>
                    <h3 className="text-sm font-bold theme-text-main">Hero Portrait Photo</h3>
                    <p className="text-xs theme-text-sub">Not shown at the moment: the opening uses the cut-out portrait in public/assets/portrait.webp</p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-5 pt-1">
                  <div className="w-28 h-36 rounded-xl overflow-hidden border theme-border-strong bg-black shadow-inner flex-shrink-0">
                    <img
                      src={homeForm.heroProfileImage || '/assets/hero_pixel.jpg'}
                      alt="Hero Portrait"
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="flex-1 space-y-3 w-full">
                    <label className={`px-4 py-2 rounded-xl border theme-border-strong theme-bg-main hover:theme-bg-box text-xs font-semibold theme-text-main cursor-pointer inline-flex items-center space-x-2 transition-all ${
                      isUploadingHeroPhoto ? 'opacity-75 animate-pulse cursor-wait' : ''
                    }`}>
                      {isUploadingHeroPhoto ? (
                        <Loader2 size={14} className="animate-spin text-emerald-500" />
                      ) : (
                        <Upload size={14} className="text-emerald-500" />
                      )}
                      <span>{isUploadingHeroPhoto ? 'Uploading Photo...' : 'Upload Photo from Device'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={isUploadingHeroPhoto}
                        onChange={handleHeroPhotoUpload}
                        className="hidden"
                      />
                    </label>

                    <div>
                      <label className="block text-[11px] font-mono text-neutral-400 mb-1">Or image path / link:</label>
                      <input
                        type="text"
                        placeholder="e.g. /assets/hero_pixel.jpg"
                        value={homeForm.heroProfileImage || ''}
                        onChange={(e) => setHomeForm({ ...homeForm, heroProfileImage: e.target.value })}
                        className="w-full bg-transparent border theme-border-strong rounded-xl px-3.5 py-2 text-xs font-mono theme-text-main focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Identity & Headings */}
              <div className="p-6 rounded-2xl border theme-border-strong theme-bg-card space-y-4">
                <div className="border-b theme-border-subtle pb-3">
                  <h3 className="text-sm font-bold theme-text-main">Titles &amp; Branding</h3>
                  <p className="text-xs theme-text-sub">Your display name, role, and collaboration status</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <div>
                    <label className="block text-xs font-semibold theme-text-main mb-1">First Name</label>
                    <input
                      type="text"
                      value={homeForm.nameFirst || ''}
                      onChange={(e) => setHomeForm({ ...homeForm, nameFirst: e.target.value })}
                      className="w-full bg-transparent border theme-border-strong rounded-xl px-3.5 py-2 text-sm theme-text-main focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold theme-text-main mb-1">Last Name</label>
                    <input
                      type="text"
                      value={homeForm.nameLast || ''}
                      onChange={(e) => setHomeForm({ ...homeForm, nameLast: e.target.value })}
                      className="w-full bg-transparent border theme-border-strong rounded-xl px-3.5 py-2 text-sm theme-text-main focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold theme-text-main mb-1">Status Badge Text</label>
                    <input
                      type="text"
                      value={homeForm.statusBadgeText || ''}
                      onChange={(e) => setHomeForm({ ...homeForm, statusBadgeText: e.target.value })}
                      className="w-full bg-transparent border theme-border-strong rounded-xl px-3.5 py-2 text-sm theme-text-main focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold theme-text-main mb-1">Headline Subtitle</label>
                    <input
                      type="text"
                      value={homeForm.mainHeadline || ''}
                      onChange={(e) => setHomeForm({ ...homeForm, mainHeadline: e.target.value })}
                      className="w-full bg-transparent border theme-border-strong rounded-xl px-3.5 py-2 text-sm theme-text-main focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold theme-text-main mb-1">Specialties Monospace Line</label>
                  <input
                    type="text"
                    value={homeForm.specialtiesLine || ''}
                    onChange={(e) => setHomeForm({ ...homeForm, specialtiesLine: e.target.value })}
                    className="w-full bg-transparent border theme-border-strong rounded-xl px-3.5 py-2 text-sm font-mono text-amber-500 theme-text-main focus:outline-none"
                  />
                </div>
              </div>

              {/* Bio Paragraph */}
              <div className="p-6 rounded-2xl border theme-border-strong theme-bg-card space-y-4">
                <div className="border-b theme-border-subtle pb-3">
                  <h3 className="text-sm font-bold theme-text-main">About Bio Paragraph</h3>
                  <p className="text-xs theme-text-sub">The paragraph with character-by-character typing animation</p>
                </div>

                <div>
                  <textarea
                    rows={4}
                    value={homeForm.bioText || ''}
                    onChange={(e) => setHomeForm({ ...homeForm, bioText: e.target.value })}
                    className="w-full bg-transparent border theme-border-strong rounded-xl p-3.5 text-sm theme-text-main leading-relaxed focus:outline-none"
                    placeholder="Enter your student bio..."
                  />
                </div>
              </div>

              {/* Service & Skills Badges */}
              <div className="p-6 rounded-2xl border theme-border-strong theme-bg-card space-y-4">
                <div className="border-b theme-border-subtle pb-3">
                  <h3 className="text-sm font-bold theme-text-main">Focus Area Badges</h3>
                  <p className="text-xs theme-text-sub">Pill tags rendered above your bio paragraph</p>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  {(homeForm.serviceTags || []).map((tag, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-lg border theme-border-strong text-xs font-mono font-semibold theme-bg-main"
                    >
                      <span>{tag}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveServiceTag(tag)}
                        className="hover:text-rose-400 font-bold ml-1 cursor-pointer"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>

                <div className="flex space-x-2 max-w-md pt-2">
                  <input
                    type="text"
                    placeholder="Add tag (e.g. Next.js, C++ Systems)..."
                    value={newServiceTagInput}
                    onChange={(e) => setNewServiceTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddServiceTag();
                      }
                    }}
                    className="flex-1 bg-transparent border theme-border-strong rounded-xl px-3.5 py-1.5 text-xs theme-text-main focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddServiceTag}
                    className="px-4 py-1.5 rounded-xl border theme-border-strong theme-bg-main text-xs font-bold cursor-pointer hover:theme-bg-box"
                  >
                    Add
                  </button>
                </div>
              </div>

              {/* Bottom Action Footer */}
              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm('Reset Home Screen text and photo back to defaults?')) {
                      save(resetHomeContentToDefaults, 'Home screen reset to defaults').then((done) => done && setHomeEdits(null));
                    }
                  }}
                  className="px-4 py-2 rounded-xl border theme-border-strong theme-bg-main text-xs font-semibold theme-text-sub hover:theme-text-main cursor-pointer"
                >
                  Reset Defaults
                </button>

                <button
                  type="submit"
                  disabled={isSaving}
                  className="retro-btn px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center space-x-2 cursor-pointer shadow-md"
                >
                  <Check size={16} />
                  <span>{isSaving ? 'Saving…' : 'Save Home Screen'}</span>
                </button>
              </div>

            </form>
          </div>
        )}

      </main>

      {/* ======================================================== */}
      {/* FIREBASE CONFIGURATION & CLOUD SYNC MODAL */}
      {/* ======================================================== */}
      {isFirebaseModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm overflow-y-auto">
          <div className="relative w-full max-w-xl theme-bg-card rounded-[24px] border theme-border-strong p-6 sm:p-8 retro-card shadow-2xl my-8">
            <div className="flex items-center justify-between pb-4 border-b theme-border-subtle">
              <div className="flex items-center space-x-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center border border-amber-500/20">
                  <Database size={18} />
                </div>
                <div>
                  <h2 className="text-lg font-bold theme-text-main">Firebase Cloud Database</h2>
                  <p className="text-xs theme-text-sub">Real-time cloud persistence for projects and media</p>
                </div>
              </div>
              <button
                onClick={() => setIsFirebaseModalOpen(false)}
                className="p-1 rounded-lg theme-text-sub hover:theme-text-main cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Sub-Tabs: Connect Keys vs Step-by-Step Tutorial */}
            <div className="flex items-center space-x-2 mt-4 border-b theme-border-subtle pb-3">
              <button
                type="button"
                onClick={() => setFirebaseModalTab('connect')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer inline-flex items-center space-x-1.5 border ${
                  firebaseModalTab === 'connect'
                    ? 'theme-bg-main theme-border-strong text-emerald-400 retro-card'
                    : 'border-transparent theme-text-sub hover:theme-text-main'
                }`}
              >
                <Key size={13} />
                <span>Connect Credentials</span>
              </button>

              <button
                type="button"
                onClick={() => setFirebaseModalTab('tutorial')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer inline-flex items-center space-x-1.5 border ${
                  firebaseModalTab === 'tutorial'
                    ? 'theme-bg-main theme-border-strong text-amber-400 retro-card'
                    : 'border-transparent theme-text-sub hover:theme-text-main'
                }`}
              >
                <BookOpen size={13} />
                <span>Step-by-Step Tutorial</span>
              </button>
            </div>

            {/* TAB A: STEP-BY-STEP TUTORIAL */}
            {firebaseModalTab === 'tutorial' ? (
              <div className="space-y-4 mt-4 max-h-[60vh] overflow-y-auto pr-1 text-xs leading-relaxed">
                
                {/* Step 1 */}
                <div className="p-3.5 rounded-xl border theme-border-strong theme-bg-main space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-amber-400">Step 1: Create Free Project</span>
                    <a
                      href="https://console.firebase.google.com"
                      target="_blank"
                      rel="noreferrer"
                      className="px-2.5 py-1 rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-400 font-bold text-[10px] inline-flex items-center space-x-1"
                    >
                      <span>Open Firebase Console</span>
                      <ExternalLink size={10} />
                    </a>
                  </div>
                  <p className="theme-text-sub">
                    Go to Firebase Console, click <strong>"Add project"</strong>, enter a project name (e.g. <code>heagan-portfolio</code>), and click <strong>Create</strong>.
                  </p>
                </div>

                {/* Step 2 */}
                <div className="p-3.5 rounded-xl border theme-border-strong theme-bg-main space-y-1.5">
                  <span className="font-mono font-bold text-amber-400">Step 2: Register Web App</span>
                  <p className="theme-text-sub">
                    On your project dashboard, click the <strong>Web icon (<code>&lt;/&gt;</code>)</strong>. Enter an app nickname and click <strong>Register app</strong>.
                  </p>
                  <p className="theme-text-sub">
                    You will see a code snippet containing <code>apiKey</code>, <code>projectId</code>, <code>authDomain</code>, etc. Keep this page open!
                  </p>
                </div>

                {/* Step 3 */}
                <div className="p-3.5 rounded-xl border theme-border-strong theme-bg-main space-y-1.5">
                  <span className="font-mono font-bold text-amber-400">Step 3: Enable Firestore Database</span>
                  <p className="theme-text-sub">
                    In the left sidebar, click <strong>Build &gt; Firestore Database</strong> &rarr; click <strong>"Create database"</strong>.
                  </p>
                  <p className="theme-text-sub">
                    Select your closest location (e.g. <code>asia-southeast1</code> or default), choose <strong>"Start in production mode"</strong>, and click <strong>Create</strong>.
                  </p>
                </div>

                {/* Step 4 */}
                <div className="p-3.5 rounded-xl border theme-border-strong theme-bg-main space-y-1.5">
                  <span className="font-mono font-bold text-amber-400">Step 4: Enable Cloud Storage</span>
                  <p className="theme-text-sub">
                    In the left sidebar, click <strong>Build &gt; Storage</strong> &rarr; click <strong>"Get started"</strong>.
                  </p>
                  <p className="theme-text-sub">
                    Select <strong>"Start in production mode"</strong> and click <strong>Done</strong>. This allows image uploads to save in Google Cloud Storage.
                  </p>
                </div>

                {/* Step 5 */}
                <div className="p-3.5 rounded-xl border theme-border-strong theme-bg-main space-y-1.5">
                  <span className="font-mono font-bold text-emerald-400">Step 5: Paste Keys &amp; Connect</span>
                  <p className="theme-text-sub">
                    Click the <strong>"Connect Credentials"</strong> tab above, paste the copied keys into the matching fields, and click <strong>"Save &amp; Connect"</strong>.
                  </p>
                </div>

                {/* Step 6 */}
                <div className="p-3.5 rounded-xl border theme-border-strong theme-bg-main space-y-1.5">
                  <span className="font-mono font-bold text-emerald-400">Step 6: Click "Seed to Cloud"</span>
                  <p className="theme-text-sub">
                    Once connected, click the green <strong>"Seed to Cloud"</strong> button to upload your entire portfolio projects and skills to your cloud database in 1 click!
                  </p>
                </div>

                <div className="pt-2 text-center">
                  <button
                    type="button"
                    onClick={() => setFirebaseModalTab('connect')}
                    className="retro-btn px-5 py-2.5 rounded-xl text-xs font-bold cursor-pointer inline-flex items-center space-x-1.5"
                  >
                    <span>I'm Ready, Enter Credentials →</span>
                  </button>
                </div>

              </div>
            ) : (

              /* TAB B: CONNECT KEYS FORM */
              <>
                {/* Cloud Sync Action Banner */}
                <div className="mt-4 p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-emerald-400">1-Click Cloud Seeding</p>
                      <p className="text-[11px] theme-text-sub">Upload all existing projects &amp; skills directly into Firestore database</p>
                    </div>
                    <button
                      type="button"
                      onClick={handleSeedToCloud}
                      disabled={!isFirebaseConfigured || isSyncingData}
                      className={`px-4 py-2 rounded-xl text-xs font-bold font-mono transition-all cursor-pointer inline-flex items-center space-x-1.5 ${
                        isFirebaseConfigured && !isSyncingData
                          ? 'retro-btn'
                          : 'opacity-50 cursor-not-allowed border theme-border-strong theme-bg-main text-neutral-400'
                      }`}
                    >
                      <RefreshCw size={13} className={isSyncingData ? 'animate-spin' : ''} />
                      <span>{isSyncingData ? 'Uploading...' : 'Seed to Cloud'}</span>
                    </button>
                  </div>
                </div>

                {/* Config Form */}
                <form onSubmit={handleSaveFirebaseConfig} className="space-y-3.5 mt-4">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold theme-text-sub uppercase tracking-wider font-mono">
                      Firebase Web App Credentials
                    </p>
                    <button
                      type="button"
                      onClick={() => setFirebaseModalTab('tutorial')}
                      className="text-xs text-amber-400 hover:underline font-semibold cursor-pointer"
                    >
                      Need help? View Tutorial
                    </button>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold theme-text-main mb-1">API Key</label>
                    <input
                      type="text"
                      placeholder="AIzaSy..."
                      value={firebaseForm.apiKey}
                      onChange={(e) => setFirebaseForm({ ...firebaseForm, apiKey: e.target.value })}
                      className="w-full bg-transparent border theme-border-strong rounded-xl px-3 py-2 text-xs theme-text-main focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold theme-text-main mb-1">Project ID</label>
                      <input
                        type="text"
                        placeholder="heagan-portfolio-123"
                        value={firebaseForm.projectId}
                        onChange={(e) => setFirebaseForm({ ...firebaseForm, projectId: e.target.value })}
                        className="w-full bg-transparent border theme-border-strong rounded-xl px-3 py-2 text-xs theme-text-main focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold theme-text-main mb-1">Auth Domain</label>
                      <input
                        type="text"
                        placeholder="heagan-portfolio.firebaseapp.com"
                        value={firebaseForm.authDomain}
                        onChange={(e) => setFirebaseForm({ ...firebaseForm, authDomain: e.target.value })}
                        className="w-full bg-transparent border theme-border-strong rounded-xl px-3 py-2 text-xs theme-text-main focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold theme-text-main mb-1">Storage Bucket</label>
                      <input
                        type="text"
                        placeholder="heagan-portfolio.appspot.com"
                        value={firebaseForm.storageBucket}
                        onChange={(e) => setFirebaseForm({ ...firebaseForm, storageBucket: e.target.value })}
                        className="w-full bg-transparent border theme-border-strong rounded-xl px-3 py-2 text-xs theme-text-main focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold theme-text-main mb-1">App ID</label>
                      <input
                        type="text"
                        placeholder="1:123456789:web:abcdef"
                        value={firebaseForm.appId}
                        onChange={(e) => setFirebaseForm({ ...firebaseForm, appId: e.target.value })}
                        className="w-full bg-transparent border theme-border-strong rounded-xl px-3 py-2 text-xs theme-text-main focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="pt-4 border-t theme-border-subtle flex items-center justify-between">
                    {isFirebaseConfigured ? (
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm('Disconnect Firebase configuration?')) {
                            clearStoredFirebaseConfig();
                          }
                        }}
                        className="text-xs text-rose-500 hover:underline font-semibold cursor-pointer"
                      >
                        Disconnect Cloud
                      </button>
                    ) : (
                      <span className="text-[11px] theme-text-sub">
                        Get credentials from <a href="https://console.firebase.google.com" target="_blank" rel="noreferrer" className="text-emerald-400 underline">Firebase Console</a>
                      </span>
                    )}

                    <div className="flex items-center space-x-2">
                      <button
                        type="button"
                        onClick={() => setIsFirebaseModalOpen(false)}
                        className="px-3.5 py-2 rounded-xl text-xs font-semibold theme-text-sub cursor-pointer"
                      >
                        Close
                      </button>
                      <button
                        type="submit"
                        className="retro-btn px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
                      >
                        Save &amp; Connect
                      </button>
                    </div>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* PROJECT EDIT / CREATE MODAL */}
      {/* ======================================================== */}
      {isProjectModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm overflow-y-auto">
          <div className="relative w-full max-w-3xl theme-bg-card rounded-[24px] border theme-border-strong p-6 sm:p-8 retro-card shadow-2xl my-8 max-h-[90vh] flex flex-col justify-between overflow-y-auto">
            
            <div className="flex items-center justify-between pb-4 border-b theme-border-subtle">
              <div>
                <h2 className="text-xl font-bold theme-text-main">
                  {editingProjectId ? 'Edit Project' : 'Create New Project'}
                </h2>
                <p className="text-xs theme-text-sub">Fill out project metadata, highlights, and gallery images</p>
              </div>
              <button
                onClick={() => setIsProjectModalOpen(false)}
                className="p-2 rounded-xl theme-text-sub hover:theme-text-main hover:theme-bg-box cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveProject} className="space-y-6 pt-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold theme-text-main mb-1">Project Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Memory Profiler C++"
                    value={projectForm.name}
                    onChange={(e) => setProjectForm({ ...projectForm, name: e.target.value })}
                    className="w-full bg-transparent border theme-border-strong rounded-xl px-3.5 py-2.5 text-sm theme-text-main focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold theme-text-main mb-1">Subtitle / Role Summary</label>
                  <input
                    type="text"
                    placeholder="e.g. Lead Systems Engineer"
                    value={projectForm.subtitle}
                    onChange={(e) => setProjectForm({ ...projectForm, subtitle: e.target.value })}
                    className="w-full bg-transparent border theme-border-strong rounded-xl px-3.5 py-2.5 text-sm theme-text-main focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold theme-text-main mb-1">Category</label>
                  <select
                    value={projectForm.category}
                    onChange={(e) => setProjectForm({ ...projectForm, category: e.target.value })}
                    className="w-full bg-transparent border theme-border-strong rounded-xl px-3.5 py-2.5 text-sm theme-text-main focus:outline-none"
                  >
                    <option value="software" className="bg-neutral-900 text-white">Software &amp; Systems</option>
                    <option value="creative" className="bg-neutral-900 text-white">Creative Media / PGVG</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold theme-text-main mb-1">Year &amp; Term</label>
                  <input
                    type="text"
                    placeholder="e.g. 2025 – 2026"
                    value={projectForm.yearRole}
                    onChange={(e) => setProjectForm({ ...projectForm, yearRole: e.target.value })}
                    className="w-full bg-transparent border theme-border-strong rounded-xl px-3.5 py-2.5 text-sm theme-text-main focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="liveUrl" className="block text-xs font-semibold theme-text-main mb-1">Live site link (optional)</label>
                  <input
                    id="liveUrl"
                    type="url"
                    placeholder="https://"
                    value={projectForm.liveUrl}
                    onChange={(e) => setProjectForm({ ...projectForm, liveUrl: e.target.value })}
                    className="w-full bg-transparent border theme-border-strong rounded-xl px-3.5 py-2.5 text-sm theme-text-main focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="repoUrl" className="block text-xs font-semibold theme-text-main mb-1">Code link (optional)</label>
                  <input
                    id="repoUrl"
                    type="url"
                    placeholder="https://github.com/"
                    value={projectForm.repoUrl}
                    onChange={(e) => setProjectForm({ ...projectForm, repoUrl: e.target.value })}
                    className="w-full bg-transparent border theme-border-strong rounded-xl px-3.5 py-2.5 text-sm theme-text-main focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold theme-text-main mb-1">Overview Description</label>
                <textarea
                  rows={3}
                  placeholder="Describe the background, objective, and architecture of this project..."
                  value={projectForm.overview}
                  onChange={(e) => setProjectForm({ ...projectForm, overview: e.target.value })}
                  className="w-full bg-transparent border theme-border-strong rounded-xl px-3.5 py-2.5 text-sm theme-text-main focus:outline-none resize-none"
                />
              </div>

              {/* Key Results / Highlights */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-semibold theme-text-main">Key Results &amp; Highlights</label>
                  <button
                    type="button"
                    onClick={handleAddKeyResult}
                    className="text-xs text-emerald-500 font-semibold hover:underline inline-flex items-center space-x-1"
                  >
                    <Plus size={13} />
                    <span>Add Item</span>
                  </button>
                </div>
                <div className="space-y-2">
                  {projectForm.keyResults.map((result, idx) => (
                    <div key={idx} className="flex items-center space-x-2">
                      <input
                        type="text"
                        placeholder={`Highlight #${idx + 1}`}
                        value={result}
                        onChange={(e) => handleKeyResultChange(idx, e.target.value)}
                        className="flex-1 bg-transparent border theme-border-strong rounded-xl px-3.5 py-2 text-sm theme-text-main focus:outline-none"
                      />
                      {projectForm.keyResults.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveKeyResult(idx)}
                          className="p-2 text-neutral-400 hover:text-rose-500"
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Tech Stack Tags */}
              <div>
                <label className="block text-xs font-semibold theme-text-main mb-1">Tech Stack &amp; Skills</label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {projectForm.techStack.map((tag, tIdx) => (
                    <span key={tIdx} className="px-2.5 py-1 rounded-lg text-xs font-mono font-bold border theme-border-strong theme-bg-main theme-text-main flex items-center space-x-1.5">
                      <span>#{tag}</span>
                      <button type="button" onClick={() => handleRemoveTag(tag)} className="hover:text-rose-400">
                        <X size={12} />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    placeholder="Add technology (e.g. C++, React, Git)..."
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddTag(e);
                      }
                    }}
                    className="flex-1 bg-transparent border theme-border-strong rounded-xl px-3.5 py-2 text-sm theme-text-main focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddTag}
                    className="px-4 py-2 rounded-xl border theme-border-strong theme-bg-card font-semibold text-xs theme-text-main cursor-pointer"
                  >
                    Add
                  </button>
                </div>
              </div>

              {/* Photo Gallery & Uploads */}
              <div>
                <label className="block text-xs font-semibold theme-text-main mb-1">Photos &amp; Media Gallery</label>
                
                {/* Upload Buttons */}
                <div className="flex flex-wrap items-center gap-3 mb-3">
                  <label className={`px-4 py-2 rounded-xl border theme-border-strong theme-bg-card hover:theme-bg-box text-xs font-semibold theme-text-main cursor-pointer inline-flex items-center space-x-2 shadow-xs transition-all ${
                    isUploadingImage 
                      ? 'opacity-75 ring-2 ring-emerald-500/30 animate-pulse cursor-wait' 
                      : ''
                  }`}>
                    {isUploadingImage ? (
                      <Loader2 size={14} className="animate-spin text-emerald-500" />
                    ) : (
                      <Upload size={14} className="text-emerald-500" />
                    )}
                    <span>{isUploadingImage ? 'Uploading Photos...' : 'Upload Photo from Device'}</span>
                    <input type="file" accept="image/*" multiple disabled={isUploadingImage} onChange={handleFileUpload} className="hidden" />
                  </label>

                  <div className="flex-1 flex space-x-2 min-w-[220px]">
                    <input
                      type="url"
                      placeholder="Paste image URL (e.g. /assets/my_pic.jpg)..."
                      value={urlInput}
                      onChange={(e) => setUrlInput(e.target.value)}
                      className="flex-1 bg-transparent border theme-border-strong rounded-xl px-3 py-1.5 text-xs theme-text-main focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleAddImageUrl}
                      className="px-3 py-1.5 rounded-xl border theme-border-strong theme-bg-card text-xs font-semibold cursor-pointer"
                    >
                      Add URL
                    </button>
                  </div>
                </div>

                {/* Thumbnails Strip */}
                {projectForm.images.length > 0 ? (
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3 p-3 rounded-2xl border theme-border-subtle theme-bg-main">
                    {projectForm.images.map((img, idx) => (
                      <div key={idx} className="relative aspect-[4/3] rounded-xl overflow-hidden border theme-border-strong group">
                        <img src={img} alt="Thumbnail" className="w-full h-full object-cover" />
                        {idx === 0 && (
                          <span className="absolute top-1 left-1 bg-emerald-500 text-black px-1.5 py-0.5 rounded text-[9px] font-bold">
                            Cover
                          </span>
                        )}
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center space-x-1.5 transition-opacity">
                          {idx !== 0 && (
                            <button
                              type="button"
                              onClick={() => handleSetPrimaryImage(idx)}
                              title="Make Cover Image"
                              className="p-1 rounded bg-white/20 hover:bg-white/40 text-white text-xs"
                            >
                              <Star size={13} />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleRemoveImage(idx)}
                            title="Remove image"
                            className="p-1 rounded bg-rose-500/30 hover:bg-rose-500 text-white text-xs"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs theme-text-sub italic">No images attached yet.</p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t theme-border-subtle flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsProjectModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl border theme-border-subtle text-xs font-semibold theme-text-sub hover:theme-text-main cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUploadingImage || isSaving}
                  className={`px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center space-x-2 transition-all ${
                    isUploadingImage
                      ? 'opacity-60 cursor-not-allowed border border-white/20 bg-black/50 text-neutral-300 ring-1 ring-white/10'
                      : 'retro-btn cursor-pointer'
                  }`}
                >
                  {isUploadingImage ? (
                    <>
                      <Loader2 size={15} className="animate-spin text-emerald-400" />
                      <span>Uploading Photos...</span>
                    </>
                  ) : (
                    <>
                      <Check size={16} />
                      <span>{isSaving ? 'Saving…' : 'Save Project'}</span>
                    </>
                  )}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* SKILL / LANGUAGE EDIT / CREATE MODAL */}
      {/* ======================================================== */}
      {isLangModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm overflow-y-auto">
          <div className="relative w-full max-w-lg theme-bg-card rounded-[24px] border theme-border-strong p-6 sm:p-8 retro-card shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b theme-border-subtle">
              <h2 className="text-xl font-bold theme-text-main">
                {editingLangId ? 'Edit Skill / Language' : 'Add New Skill'}
              </h2>
              <button
                onClick={() => setIsLangModalOpen(false)}
                className="p-1 rounded-lg theme-text-sub hover:theme-text-main"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveLanguage} className="space-y-4 pt-4">
              <div>
                <label className="block text-xs font-semibold theme-text-main mb-1">Language / Technology Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Python, C++, React"
                  value={langForm.name}
                  onChange={(e) => setLangForm({ ...langForm, name: e.target.value })}
                  className="w-full bg-transparent border theme-border-strong rounded-xl px-3.5 py-2.5 text-sm theme-text-main focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold theme-text-main mb-1">Category Tag</label>
                <input
                  type="text"
                  placeholder="e.g. Systems, Web, Data"
                  value={langForm.tag}
                  onChange={(e) => setLangForm({ ...langForm, tag: e.target.value })}
                  className="w-full bg-transparent border theme-border-strong rounded-xl px-3.5 py-2.5 text-sm theme-text-main focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold theme-text-main mb-1">Built-in Official Icon</label>
                <select
                  value={langForm.logoKey}
                  onChange={(e) => setLangForm({ ...langForm, logoKey: e.target.value })}
                  className="w-full bg-transparent border theme-border-strong rounded-xl px-3.5 py-2.5 text-sm theme-text-main focus:outline-none"
                >
                  <option value="c" className="bg-neutral-900 text-white">C Programming</option>
                  <option value="cpp" className="bg-neutral-900 text-white">C++</option>
                  <option value="python" className="bg-neutral-900 text-white">Python</option>
                  <option value="js" className="bg-neutral-900 text-white">JavaScript</option>
                  <option value="ts" className="bg-neutral-900 text-white">TypeScript</option>
                  <option value="react" className="bg-neutral-900 text-white">React</option>
                  <option value="tailwind" className="bg-neutral-900 text-white">Tailwind CSS</option>
                  <option value="vite" className="bg-neutral-900 text-white">Vite</option>
                  <option value="firebase" className="bg-neutral-900 text-white">Firebase</option>
                  <option value="git" className="bg-neutral-900 text-white">Git</option>
                  <option value="html" className="bg-neutral-900 text-white">HTML5</option>
                  <option value="css" className="bg-neutral-900 text-white">CSS3</option>
                  <option value="custom" className="bg-neutral-900 text-white">Custom Upload / URL</option>
                </select>
              </div>

              {/* Custom Logo Upload if wanted */}
              <div>
                <label className="block text-xs font-semibold theme-text-main mb-1">Custom Logo (Optional)</label>
                <input
                  type="text"
                  placeholder="Custom image URL (or upload below)"
                  value={customLogoInput}
                  onChange={(e) => setCustomLogoInput(e.target.value)}
                  className="w-full bg-transparent border theme-border-strong rounded-xl px-3.5 py-2 text-xs theme-text-main focus:outline-none mb-2"
                />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleCustomLogoUpload}
                  className="text-xs theme-text-sub"
                />
              </div>

              {/* Live Preview */}
              <div className="pt-2 flex items-center space-x-3 p-3 rounded-xl border theme-border-subtle theme-bg-main">
                <div className="w-10 h-10 flex items-center justify-center">
                  <LanguageLogo logoKey={langForm.logoKey} customUrl={customLogoInput} className="w-8 h-8 object-contain" />
                </div>
                <div>
                  <p className="text-sm font-bold theme-text-main">{langForm.name || 'Preview'}</p>
                  <p className="text-[11px] font-mono text-emerald-400">{langForm.tag || 'Systems'}</p>
                </div>
              </div>

              <div className="pt-4 border-t theme-border-subtle flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsLangModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold theme-text-sub"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="retro-btn px-5 py-2 rounded-xl text-xs font-bold cursor-pointer"
                >
                  {isSaving ? 'Saving…' : 'Save Skill'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* EXPORT CODE DRAWER / MODAL */}
      {/* ======================================================== */}
      {isExportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="relative w-full max-w-2xl theme-bg-card rounded-[24px] border theme-border-strong p-6 sm:p-8 retro-card shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b theme-border-subtle">
              <div>
                <h2 className="text-lg font-bold theme-text-main">Export Code to File</h2>
                <p className="text-xs theme-text-sub">Copy this array directly into your <code className="text-emerald-400">src/data/projectsData.js</code> to commit permanently to GitHub</p>
              </div>
              <button onClick={() => setIsExportOpen(false)} className="p-1 theme-text-sub hover:theme-text-main">
                <X size={18} />
              </button>
            </div>

            <div className="mt-4">
              <pre className="p-4 rounded-xl border theme-border-strong bg-black/80 font-mono text-xs text-neutral-300 max-h-80 overflow-y-auto select-all">
                {exportType === 'projects' ? exportProjectsCode() : exportLanguagesCode()}
              </pre>
            </div>

            <div className="mt-4 flex items-center justify-between">
              <span className="text-xs text-emerald-400 font-mono">
                {copied ? '✓ Copied to clipboard!' : ''}
              </span>
              <button
                onClick={() => {
                  const code = exportType === 'projects' ? exportProjectsCode() : exportLanguagesCode();
                  navigator.clipboard.writeText(code);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 3000);
                  showToast('Code copied to clipboard!');
                }}
                className="retro-btn px-5 py-2 rounded-xl text-xs font-bold cursor-pointer inline-flex items-center space-x-1.5"
              >
                <Copy size={14} />
                <span>Copy Code</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* IN-APP DELETE CONFIRMATION MODAL */}
      {/* ======================================================== */}
      {deleteConfirmTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md theme-bg-card rounded-[24px] border theme-border-strong p-6 sm:p-7 retro-card shadow-2xl space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-500 flex items-center justify-center border border-rose-500/20">
                <Trash2 size={20} />
              </div>
              <div>
                <h3 className="font-bold text-base theme-text-main">
                  Delete {deleteConfirmTarget.type === 'project' ? 'Project' : 'Skill'}?
                </h3>
                <p className="text-xs theme-text-sub">This action cannot be undone</p>
              </div>
            </div>

            <p className="text-sm theme-text-main leading-relaxed">
              Are you sure you want to permanently delete <strong>"{deleteConfirmTarget.name}"</strong>? It will be removed from your portfolio and live database immediately.
            </p>

            <div className="pt-3 border-t theme-border-subtle flex items-center justify-end space-x-3">
              <button
                type="button"
                onClick={() => setDeleteConfirmTarget(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold theme-text-sub hover:theme-text-main cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-rose-500 text-white hover:bg-rose-600 transition-colors shadow-sm cursor-pointer inline-flex items-center space-x-1.5"
              >
                <Trash2 size={13} />
                <span>Delete Permanently</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* CHANGE ADMIN PASSWORD MODAL */}
      {/* ======================================================== */}
      {isChangePasswordOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md theme-bg-card rounded-[24px] border theme-border-strong p-6 sm:p-7 retro-card shadow-2xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b theme-border-subtle">
              <div className="flex items-center space-x-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center border border-amber-500/20">
                  <Key size={18} />
                </div>
                <div>
                  <h2 className="text-base font-bold theme-text-main">Change Admin Password</h2>
                  <p className="text-[11px] theme-text-sub">Update the secret password for your CMS portal</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setIsChangePasswordOpen(false);
                  setChangePasswordError('');
                }}
                className="p-1 theme-text-sub hover:theme-text-main cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleChangePassword} className="space-y-3.5">
              <div>
                <label className="block text-[11px] font-semibold theme-text-main mb-1 font-mono">
                  Current Password
                </label>
                <input
                  type="password"
                  required
                  placeholder="Enter current password..."
                  value={oldPasswordInput}
                  onChange={(e) => setOldPasswordInput(e.target.value)}
                  className="w-full bg-transparent border theme-border-strong rounded-xl px-3 py-2 text-xs theme-text-main focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold theme-text-main mb-1 font-mono">
                  New Password
                </label>
                <input
                  type="password"
                  required
                  placeholder="At least 12 characters..."
                  value={newPasswordInput}
                  onChange={(e) => setNewPasswordInput(e.target.value)}
                  className="w-full bg-transparent border theme-border-strong rounded-xl px-3 py-2 text-xs theme-text-main focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold theme-text-main mb-1 font-mono">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  required
                  placeholder="Repeat new password..."
                  value={confirmPasswordInput}
                  onChange={(e) => setConfirmPasswordInput(e.target.value)}
                  className="w-full bg-transparent border theme-border-strong rounded-xl px-3 py-2 text-xs theme-text-main focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                />
              </div>

              {changePasswordError && (
                <p className="text-xs text-rose-500 flex items-center space-x-1.5 font-medium bg-rose-500/10 border border-rose-500/20 p-2 rounded-lg">
                  <AlertCircle size={14} className="flex-shrink-0" />
                  <span>{changePasswordError}</span>
                </p>
              )}

              <div className="pt-3 border-t theme-border-subtle flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsChangePasswordOpen(false);
                    setChangePasswordError('');
                  }}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold theme-text-sub hover:theme-text-main cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="retro-btn px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
                >
                  Save New Password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
