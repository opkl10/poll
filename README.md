# מערכת דירוג עובדים מצטיינים

מערכת להצבעה שנתית על עובדים מצטיינים במקום העבודה.

## תכונות

- **ניהול משתמשים** - 3 רמות הרשאה: מנהל מערכת, מנהל מקום עבודה, עובד
- **ניהול סקרים** - יצירת סקרים שנתיים עם קטגוריות דירוג מותאמות
- **מערכת הצבעה** - הצבעה על עובדים מצטיינים לפי קטגוריות
- **תוצאות ודירוגים** - צפייה בתוצאות ובעובדים המובילים

## התקנה והפעלה

```bash
# התקנת dependencies
npm install

# הפעלת השרת
npm start

# הפעלה במצב פיתוח (עם nodemon)
npm run dev
```

השרת יפעל בכתובת: http://localhost:3000

## משתמש ברירת מחדל

- **אימייל:** admin@system.com
- **סיסמה:** admin123
- **תפקיד:** מנהל מערכת

## מבנה הפרויקט

```
poll/
├── server/
│   ├── index.js      # שרת Express
│   └── database.js   # מודל מסד נתונים SQLite
├── public/
│   ├── index.html    # דף HTML ראשי
│   ├── css/
│   │   └── style.css # עיצוב
│   └── js/
│       └── app.js    # לוגיקת Frontend
├── data/
│   └── workplace.db  # מסד נתונים (נוצר אוטומטית)
└── package.json
```

## API Endpoints

### אימות
- `POST /api/auth/login` - התחברות
- `POST /api/auth/logout` - התנתקות
- `GET /api/auth/me` - בדיקת סטטוס התחברות

### משתמשים (מנהל מערכת בלבד)
- `GET /api/users` - רשימת משתמשים
- `POST /api/users` - יצירת משתמש
- `PUT /api/users/:id` - עדכון משתמש
- `PUT /api/users/:id/password` - שינוי סיסמה
- `PUT /api/users/:id/toggle` - הפעלה/השבתה

### סקרים
- `GET /api/surveys` - רשימת סקרים (מנהלים)
- `GET /api/surveys/active` - סקרים פעילים
- `GET /api/surveys/:id` - פרטי סקר
- `POST /api/surveys` - יצירת סקר (מנהלים)
- `PUT /api/surveys/:id` - עדכון סקר
- `PUT /api/surveys/:id/toggle` - הפעלה/השבתה

### קטגוריות
- `POST /api/surveys/:id/categories` - הוספת קטגוריה
- `PUT /api/categories/:id` - עדכון קטגוריה
- `DELETE /api/categories/:id` - מחיקת קטגוריה

### הצבעות
- `POST /api/votes` - הצבעה
- `GET /api/surveys/:id/my-votes` - ההצבעות שלי
- `DELETE /api/votes/:survey_id/:category_id/:voted_for_id` - ביטול הצבעה

### תוצאות
- `GET /api/surveys/:id/results` - תוצאות סקר (מנהלים)

## רמות הרשאה

| תפקיד | הרשאות |
|-------|--------|
| מנהל מערכת (admin) | ניהול משתמשים, סקרים, צפייה בתוצאות |
| מנהל (manager) | ניהול סקרים, צפייה בתוצאות |
| עובד (employee) | הצבעה בסקרים פעילים |

## טכנולוגיות

- **Backend:** Node.js, Express
- **Database:** SQLite (better-sqlite3)
- **Frontend:** Vanilla JavaScript, HTML5, CSS3
- **Authentication:** Express Session, bcryptjs
