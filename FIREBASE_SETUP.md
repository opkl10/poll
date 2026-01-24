# הוראות הגדרת Firebase

## שלב 1: יצירת חשבון ופרויקט

1. כנס ל-[Firebase Console](https://console.firebase.google.com)
2. התחבר עם חשבון Google
3. לחץ על **Create a project** (צור פרויקט)
4. בחר שם לפרויקט (למשל: omer-site)
5. לחץ **Continue**
6. בטל את Google Analytics (לא חובה) ולחץ **Create project**
7. המתן עד שהפרויקט ייווצר ולחץ **Continue**

## שלב 2: הוספת אפליקציית Web

1. במסך הראשי של הפרויקט, לחץ על האייקון **</>** (Web)
2. בחר שם לאפליקציה (למשל: my-website)
3. **אל** תסמן Firebase Hosting
4. לחץ **Register app**
5. תראה קוד קונפיגורציה - **העתק אותו!**

הקוד נראה ככה:
```javascript
const firebaseConfig = {
  apiKey: "AIzaSy...",
  authDomain: "your-project.firebaseapp.com",
  databaseURL: "https://your-project-default-rtdb.firebaseio.com",
  projectId: "your-project",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123"
};
```

## שלב 3: יצירת Realtime Database

1. בתפריט השמאלי לחץ על **Build** → **Realtime Database**
2. לחץ על **Create Database**
3. בחר מיקום (בחר את הקרוב אליך, למשל europe-west1)
4. בחר **Start in test mode** (מצב בדיקה)
5. לחץ **Enable**

## שלב 4: עדכון הקונפיגורציה

1. פתח את הקובץ `firebase-config.js` בפרויקט שלך
2. החלף את הערכים עם מה שהעתקת:

```javascript
const firebaseConfig = {
    apiKey: "AIzaSy...",  // המפתח שלך
    authDomain: "your-project.firebaseapp.com",
    databaseURL: "https://your-project-default-rtdb.firebaseio.com",
    projectId: "your-project",
    storageBucket: "your-project.appspot.com",
    messagingSenderId: "123456789",
    appId: "1:123456789:web:abc123"
};
```

3. שמור את הקובץ

## שלב 5: דחיפה ל-GitHub

```bash
git add firebase-config.js
git commit -m "Add Firebase configuration"
git push
```

## שלב 6: בדיקה

1. פתח את האתר שלך
2. כנס לפאנל הניהול
3. שנה משהו ושמור
4. פתח את האתר בדפדפן אחר או במצב פרטי (Incognito)
5. אם השינויים מופיעים - הכל עובד!

---

## פתרון בעיות

### "Firebase not configured - using localStorage"
- ודא שהעתקת את כל הערכים נכון
- ודא שה-databaseURL מכיל את שם הפרויקט שלך

### "Permission denied"
- ב-Firebase Console לך ל-Realtime Database → Rules
- ודא שהחוקים הם:
```json
{
  "rules": {
    ".read": true,
    ".write": true
  }
}
```
- לחץ **Publish**

### הנתונים לא נשמרים
- בדוק בקונסולת הדפדפן (F12) אם יש שגיאות
- ודא שיצרת Realtime Database (לא Firestore)

---

## יתרונות Firebase

- חינמי עד 1GB אחסון
- מהיר ואמין
- עדכונים בזמן אמת
- של Google - יציב לטווח ארוך
- תיעוד מצוין
