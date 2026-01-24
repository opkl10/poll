// ========================================
// Firebase Configuration
// ========================================
//
// הוראות התקנה:
// 1. צור חשבון חינמי ב-Firebase: https://firebase.google.com
// 2. צור פרויקט חדש
// 3. לך ל-Project Settings > General > Your apps
// 4. לחץ על אייקון Web (</>) ורשום את האפליקציה
// 5. העתק את הקונפיגורציה והחלף את הערכים כאן למטה
// 6. לך ל-Build > Realtime Database ולחץ Create Database
// 7. בחר במצב Test mode (לפיתוח)
//
// ========================================

const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    databaseURL: "https://YOUR_PROJECT_ID-default-rtdb.firebaseio.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.appspot.com",
    messagingSenderId: "YOUR_SENDER_ID",
    appId: "YOUR_APP_ID"
};

// Check if Firebase config is set
const isFirebaseConfigured = () => {
    return firebaseConfig.apiKey !== "YOUR_API_KEY" &&
           firebaseConfig.projectId !== "YOUR_PROJECT_ID";
};

// Initialize Firebase (will be called after SDK loads)
let db = null;

function initFirebase() {
    if (!isFirebaseConfigured()) {
        console.log('Firebase not configured - using localStorage');
        return false;
    }

    try {
        firebase.initializeApp(firebaseConfig);
        db = firebase.database();
        console.log('Firebase initialized successfully');
        return true;
    } catch (error) {
        console.error('Firebase initialization error:', error);
        return false;
    }
}

// ========================================
// Database Functions (works with both Firebase and localStorage)
// ========================================

// Save data
async function saveData(key, data) {
    // Always save to localStorage as backup
    localStorage.setItem(key, JSON.stringify(data));

    // If Firebase is configured, save there too
    if (db) {
        try {
            await db.ref(key).set(data);
            console.log(`Saved ${key} to Firebase`);
        } catch (error) {
            console.error(`Error saving ${key} to Firebase:`, error);
        }
    }
}

// Load data
async function loadData(key, defaultValue = null) {
    // Try Firebase first
    if (db) {
        try {
            const snapshot = await db.ref(key).once('value');
            const data = snapshot.val();
            if (data !== null) {
                // Also update localStorage
                localStorage.setItem(key, JSON.stringify(data));
                return data;
            }
        } catch (error) {
            console.error(`Error loading ${key} from Firebase:`, error);
        }
    }

    // Fallback to localStorage
    const localData = localStorage.getItem(key);
    if (localData) {
        return JSON.parse(localData);
    }

    return defaultValue;
}

// Delete data
async function deleteData(key) {
    localStorage.removeItem(key);

    if (db) {
        try {
            await db.ref(key).remove();
        } catch (error) {
            console.error(`Error deleting ${key} from Firebase:`, error);
        }
    }
}

// Listen for real-time updates (optional)
function onDataChange(key, callback) {
    if (db) {
        db.ref(key).on('value', (snapshot) => {
            callback(snapshot.val());
        });
    }
}
