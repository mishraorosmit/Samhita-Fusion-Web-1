// ============================================
// Firebase Configuration
// ============================================
// IMPORTANT: Replace these values with your own Firebase project credentials
// Get these from: Firebase Console > Project Settings > General > Your apps > Web app

const firebaseConfig = {
  apiKey: "AIzaSyDNMEWhg48LuuHqyQZ7MOqLKkXO--wBN-A",
  authDomain: "samhita-fusion.firebaseapp.com",
  projectId: "samhita-fusion",
  storageBucket: "samhita-fusion.firebasestorage.app",
  messagingSenderId: "281719027712",
  appId: "1:281719027712:web:7755e7b71ce7cb7c4240e5"
};

// Initialize Firebase (will be done when Firebase SDK is loaded)
let app, auth, db, storage;

// Check if Firebase is loaded
if (typeof firebase !== 'undefined') {
  try {
    app = firebase.initializeApp(firebaseConfig);
    auth = firebase.auth();
    db = firebase.firestore();
    storage = firebase.storage();
    console.log('✅ Firebase initialized successfully');
  } catch (error) {
    console.error('❌ Firebase initialization error:', error);
  }
} else {
  console.warn('⚠️ Firebase SDK not loaded. Make sure to include Firebase scripts in your HTML.');
}

// Export for use in other files
window.firebaseApp = app;
window.firebaseAuth = auth;
window.firebaseDB = db;
window.firebaseStorage = storage;
