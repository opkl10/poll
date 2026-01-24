# הוראות הגדרת Supabase

## שלב 1: יצירת חשבון ופרויקט

1. כנס ל-[Supabase](https://supabase.com)
2. לחץ על **Start your project**
3. התחבר עם GitHub או צור חשבון
4. לחץ על **New project**
5. בחר ארגון (Organization) או צור חדש
6. מלא:
   - **Name**: שם הפרויקט (למשל: omer-site)
   - **Database Password**: סיסמה חזקה (שמור אותה!)
   - **Region**: בחר את הקרוב אליך
7. לחץ **Create new project**
8. המתן כדקה עד שהפרויקט ייווצר

## שלב 2: יצירת טבלת נתונים

1. בתפריט השמאלי לחץ על **SQL Editor**
2. לחץ על **New query**
3. העתק והדבק את הקוד הבא:

```sql
-- יצירת טבלת נתונים
CREATE TABLE site_data (
  id BIGSERIAL PRIMARY KEY,
  key TEXT UNIQUE NOT NULL,
  value JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- הפעלת אבטחה ברמת שורה
ALTER TABLE site_data ENABLE ROW LEVEL SECURITY;

-- מדיניות גישה ציבורית (לקריאה וכתיבה)
CREATE POLICY "Allow public read" ON site_data FOR SELECT USING (true);
CREATE POLICY "Allow public insert" ON site_data FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update" ON site_data FOR UPDATE USING (true);
CREATE POLICY "Allow public delete" ON site_data FOR DELETE USING (true);
```

4. לחץ על **Run** (או Ctrl+Enter)
5. תראה הודעה "Success"

## שלב 3: קבלת מפתחות API

1. בתפריט השמאלי לחץ על **Settings** (גלגל שיניים)
2. לחץ על **API**
3. תראה:
   - **Project URL** - זה ה-SUPABASE_URL
   - **anon public** (תחת Project API keys) - זה ה-SUPABASE_ANON_KEY

## שלב 4: עדכון הקונפיגורציה

1. פתח את הקובץ `supabase-config.js`
2. החלף את הערכים:

```javascript
const SUPABASE_URL = 'https://xxxxxxxxxxxxx.supabase.co';  // ה-URL שלך
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6...';  // המפתח שלך
```

3. שמור את הקובץ
4. דחוף ל-GitHub:
```bash
git add supabase-config.js
git commit -m "Add Supabase configuration"
git push
```

## שלב 5: בדיקה

1. פתח את האתר שלך
2. כנס לפאנל הניהול
3. שנה משהו ושמור
4. פתח את האתר בדפדפן אחר או במצב פרטי
5. אם השינויים מופיעים - הכל עובד!

## פתרון בעיות

### "Error loading from Supabase"
- ודא שהעתקת את ה-URL והמפתח נכון
- ודא שיצרת את הטבלה `site_data`
- ודא שהרצת את פקודות ה-SQL

### הנתונים לא נשמרים
- בדוק בקונסולת הדפדפן (F12) אם יש שגיאות
- ודא שהמדיניות (Policy) נוצרה נכון

### רוצה לראות את הנתונים?
1. ב-Supabase לחץ על **Table Editor**
2. בחר בטבלה **site_data**
3. תראה את כל הנתונים השמורים

---

## יתרונות Supabase

- חינמי עד 500MB
- מהיר ואמין
- ממשק נוח
- תמיכה בזמן אמת (Real-time)
- מבוסס PostgreSQL
