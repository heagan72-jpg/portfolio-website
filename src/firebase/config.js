import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getStorage, ref as storageRef, uploadBytes, getDownloadURL } from 'firebase/storage';
import { currentConfig, isFirebaseConfigured } from './settings';

// ProjectsContext loads this file after the page has appeared
export { collection, deleteDoc, doc, onSnapshot, setDoc, writeBatch } from 'firebase/firestore';

let app = null;
let db = null;
let storage = null;

if (isFirebaseConfigured) {
  try {
    app = getApps().length === 0 ? initializeApp(currentConfig) : getApp();
    db = getFirestore(app);
    storage = getStorage(app);
    console.log('🔥 Firebase initialized successfully for project:', currentConfig.projectId);
  } catch (err) {
    console.error('🔥 Firebase initialization error:', err);
  }
} else {
  console.log('ℹ️ Firebase is not configured yet. Running in offline / local-storage fallback mode.');
}

export { app, db, storage };

/**
 * Uploads an image file to Firebase Storage under the 'projects/' path
 * and returns the permanent HTTPS download URL.
 */
export async function uploadImageToStorage(file, folder = 'projects') {
  if (!storage) {
    throw new Error('Firebase Storage is not initialized.');
  }

  const cleanFileName = file.name.replace(/[^a-zA-Z0-9.]/g, '_');
  const path = `${folder}/${Date.now()}_${cleanFileName}`;
  const fileRef = storageRef(storage, path);

  const snapshot = await uploadBytes(fileRef, file);
  const downloadUrl = await getDownloadURL(snapshot.ref);
  return downloadUrl;
}
