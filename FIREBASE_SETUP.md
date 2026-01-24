# הוראות התקנת Firebase

## למה צריך Firebase?
האתר הנוכחי שומר את כל הנתונים ב-localStorage (אחסון מקומי בדפדפן). זה אומר שהנתונים נשמרים רק במחשב שלך ולא על השרת.

עם Firebase, הנתונים יישמרו בענן ויהיו זמינים מכל מקום!

---

## שלב 1: יצירת חשבון Firebase (חינם)

1. לך לאתר: https://firebase.google.com
2. לחץ על **"Get started"** או **"Go to console"**
3. התחבר עם חשבון Google שלך

---

## שלב 2: יצירת פרויקט חדש

1. לחץ על **"Add project"** או **"Create a project"**
2. בחר שם לפרויקט (לדוגמה: `omer-okon-website`)
3. לחץ **Continue**
4. השבת את Google Analytics (אפשר להפעיל מאוחר יותר)
5. לחץ **Create project**
6. המתן עד שהפרויקט נוצר ולחץ **Continue**

---

## שלב 3: יצירת אפליקציה Web

1. במסך הראשי של הפרויקט, לחץ על אייקון ה-**Web** (זה נראה כמו `</>`)
2. בחר שם לאפליקציה (לדוגמה: `omer-website`)
3. **אין צורך** לסמן Firebase Hosting
4. לחץ **Register app**
5. **חשוב!** תקבל קוד קונפיגורציה - **שמור אותו!**

הקוד נראה כך:
```javascript
const firebaseConfig = {
  apiKey: "AIzaSy.....................",
  authDomain: "omer-okon-website.firebaseapp.com",
  databaseURL: "https://omer-okon-website-default-rtdb.firebaseio.com",
  projectId: "omer-okon-website",
  storageBucket: "omer-okon-website.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123def456"
};
```

---

## שלב 4: יצירת מסד נתונים Realtime Database

1. בתפריט הצד, לחץ על **Build** > **Realtime Database**
2. לחץ **Create Database**
3. בחר מיקום קרוב (לדוגמה: `Europe-west1`)
4. **חשוב!** בחר **Start in test mode** (מצב בדיקה)
5. לחץ **Enable**

---

## שלב 5: עדכון קובץ הקונפיגורציה

1. פתח את הקובץ `firebase-config.js` בתיקייה שלך
2. החלף את הערכים בקוד הקונפיגורציה שקיבלת:

**לפני:**
```javascript
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    databaseURL: "https://YOUR_PROJECT_ID-default-rtdb.firebaseio.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.appspot.com",
    messagingSenderId: "YOUR_SENDER_ID",
    appId: "YOUR_APP_ID"
};
```

**אחרי:**
```javascript
const firebaseConfig = {
    apiKey: "AIzaSy.....................",
    authDomain: "omer-okon-website.firebaseapp.com",
    databaseURL: "https://omer-okon-website-default-rtdb.firebaseio.com",
    projectId: "omer-okon-website",
    storageBucket: "omer-okon-website.appspot.com",
    messagingSenderId: "123456789",
    appId: "1:123456789:web:abc123def456"
};
```

3. שמור את הקובץ

---

## שלב 6: העלאה ל-Netlify

1. העלה את כל הקבצים המעודכנים ל-Netlify
2. האתר שלך יתחיל לשמור נתונים ב-Firebase!

---

## בדיקה שהכל עובד

1. לך לאתר שלך
2. פתח את הקונסול (F12 > Console)
3. תראה: `Firebase initialized successfully`
4. לך לפאנל הניהול ושמור שינוי
5. בדוק ב-Firebase Console שהנתונים נשמרו:
   - לך ל-Realtime Database
   - תראה את הנתונים שנשמרו

---

## הערות חשובות

- **Test mode** מאפשר לכולם לקרוא ולכתוב. לאחר 30 יום, תצטרך להגדיר חוקי אבטחה.
- **Firebase Spark Plan** (חינם) מספיק לאתר קטן עם כמות סבירה של נתונים.
- אם משהו לא עובד, הנתונים ימשיכו להישמר ב-localStorage כגיבוי.

---

## פתרון בעיות

**הנתונים לא נשמרים?**
1. בדוק שהעתקת נכון את הקונפיגורציה
2. ודא שיצרת Realtime Database (לא Firestore)
3. ודא שבחרת Test mode

**שגיאת Permission denied?**
1. לך ל-Realtime Database > Rules
2. ודא שהחוקים הם:
```json
{
  "rules": {
    ".read": true,
    ".write": true
  }
}
```

---

צריך עזרה? שלח הודעה!
