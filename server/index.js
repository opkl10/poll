const express = require('express');
const session = require('express-session');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const path = require('path');
const fs = require('fs');

// יצירת תיקיית data אם לא קיימת
const dataDir = path.join(__dirname, '../data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const { initializeDatabase, userQueries, surveyQueries, categoryQueries, voteQueries, db } = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));
app.use(session({
  secret: 'workplace-rating-secret-key-2024',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 } // יום אחד
}));

// אתחול מסד נתונים
initializeDatabase();

// Middleware לבדיקת התחברות
const requireAuth = (req, res, next) => {
  if (!req.session.user) {
    return res.status(401).json({ error: 'יש להתחבר למערכת' });
  }
  next();
};

// Middleware לבדיקת הרשאות מנהל מערכת
const requireAdmin = (req, res, next) => {
  if (!req.session.user || req.session.user.role !== 'admin') {
    return res.status(403).json({ error: 'אין הרשאה לפעולה זו' });
  }
  next();
};

// Middleware לבדיקת הרשאות מנהל מקום עבודה
const requireManager = (req, res, next) => {
  if (!req.session.user || !['admin', 'manager'].includes(req.session.user.role)) {
    return res.status(403).json({ error: 'אין הרשאה לפעולה זו' });
  }
  next();
};

// ============== נתיבי אימות ==============

// התחברות
app.post('/api/auth/login', (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'יש להזין אימייל וסיסמה' });
    }

    const user = userQueries.findByEmail.get(email);
    if (!user) {
      return res.status(401).json({ error: 'אימייל או סיסמה שגויים' });
    }

    if (!user.is_active) {
      return res.status(401).json({ error: 'המשתמש אינו פעיל במערכת' });
    }

    const validPassword = bcrypt.compareSync(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: 'אימייל או סיסמה שגויים' });
    }

    req.session.user = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      department: user.department
    };

    res.json({ user: req.session.user });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'שגיאה בהתחברות' });
  }
});

// התנתקות
app.post('/api/auth/logout', (req, res) => {
  req.session.destroy();
  res.json({ message: 'התנתקת בהצלחה' });
});

// בדיקת סטטוס התחברות
app.get('/api/auth/me', (req, res) => {
  if (req.session.user) {
    res.json({ user: req.session.user });
  } else {
    res.status(401).json({ error: 'לא מחובר' });
  }
});

// ============== נתיבי משתמשים ==============

// קבלת כל המשתמשים (מנהל מערכת בלבד)
app.get('/api/users', requireAdmin, (req, res) => {
  try {
    const users = userQueries.getAll.all();
    res.json(users);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'שגיאה בקבלת רשימת משתמשים' });
  }
});

// קבלת רשימת עובדים (לצורך הצבעה)
app.get('/api/users/employees', requireAuth, (req, res) => {
  try {
    const employees = userQueries.getEmployees.all();
    res.json(employees);
  } catch (error) {
    console.error('Get employees error:', error);
    res.status(500).json({ error: 'שגיאה בקבלת רשימת עובדים' });
  }
});

// יצירת משתמש חדש (מנהל מערכת בלבד)
app.post('/api/users', requireAdmin, (req, res) => {
  try {
    const { email, password, name, role, department } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({ error: 'חסרים שדות חובה' });
    }

    const existingUser = userQueries.findByEmail.get(email);
    if (existingUser) {
      return res.status(400).json({ error: 'משתמש עם אימייל זה כבר קיים' });
    }

    const hashedPassword = bcrypt.hashSync(password, 10);
    const result = userQueries.create.run({
      email,
      password: hashedPassword,
      name,
      role: role || 'employee',
      department: department || null
    });

    res.status(201).json({
      id: result.lastInsertRowid,
      email,
      name,
      role: role || 'employee',
      department
    });
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ error: 'שגיאה ביצירת משתמש' });
  }
});

// עדכון משתמש (מנהל מערכת בלבד)
app.put('/api/users/:id', requireAdmin, (req, res) => {
  try {
    const { id } = req.params;
    const { name, role, department } = req.body;

    userQueries.update.run({ id, name, role, department });
    res.json({ message: 'משתמש עודכן בהצלחה' });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ error: 'שגיאה בעדכון משתמש' });
  }
});

// שינוי סיסמה
app.put('/api/users/:id/password', requireAdmin, (req, res) => {
  try {
    const { id } = req.params;
    const { password } = req.body;

    if (!password || password.length < 6) {
      return res.status(400).json({ error: 'סיסמה חייבת להיות לפחות 6 תווים' });
    }

    const hashedPassword = bcrypt.hashSync(password, 10);
    userQueries.updatePassword.run(hashedPassword, id);
    res.json({ message: 'סיסמה שונתה בהצלחה' });
  } catch (error) {
    console.error('Update password error:', error);
    res.status(500).json({ error: 'שגיאה בשינוי סיסמה' });
  }
});

// הפעלה/השבתה של משתמש
app.put('/api/users/:id/toggle', requireAdmin, (req, res) => {
  try {
    const { id } = req.params;

    // אל תאפשר להשבית את עצמך
    if (parseInt(id) === req.session.user.id) {
      return res.status(400).json({ error: 'לא ניתן להשבית את המשתמש שלך' });
    }

    userQueries.toggleActive.run(id);
    res.json({ message: 'סטטוס משתמש שונה בהצלחה' });
  } catch (error) {
    console.error('Toggle user error:', error);
    res.status(500).json({ error: 'שגיאה בשינוי סטטוס משתמש' });
  }
});

// מחיקת משתמש
app.delete('/api/users/:id', requireAdmin, (req, res) => {
  try {
    const { id } = req.params;

    if (parseInt(id) === req.session.user.id) {
      return res.status(400).json({ error: 'לא ניתן למחוק את המשתמש שלך' });
    }

    userQueries.delete.run(id);
    res.json({ message: 'משתמש נמחק בהצלחה' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ error: 'שגיאה במחיקת משתמש' });
  }
});

// ============== נתיבי סקרים ==============

// קבלת כל הסקרים (מנהלים בלבד)
app.get('/api/surveys', requireManager, (req, res) => {
  try {
    const surveys = surveyQueries.getAll.all();
    res.json(surveys);
  } catch (error) {
    console.error('Get surveys error:', error);
    res.status(500).json({ error: 'שגיאה בקבלת רשימת סקרים' });
  }
});

// קבלת סקרים פעילים (לכל המשתמשים)
app.get('/api/surveys/active', requireAuth, (req, res) => {
  try {
    const surveys = surveyQueries.getActive.all();
    res.json(surveys);
  } catch (error) {
    console.error('Get active surveys error:', error);
    res.status(500).json({ error: 'שגיאה בקבלת סקרים פעילים' });
  }
});

// קבלת סקר בודד
app.get('/api/surveys/:id', requireAuth, (req, res) => {
  try {
    const survey = surveyQueries.findById.get(req.params.id);
    if (!survey) {
      return res.status(404).json({ error: 'סקר לא נמצא' });
    }
    const categories = categoryQueries.getBySurvey.all(req.params.id);
    res.json({ ...survey, categories });
  } catch (error) {
    console.error('Get survey error:', error);
    res.status(500).json({ error: 'שגיאה בקבלת סקר' });
  }
});

// יצירת סקר חדש
app.post('/api/surveys', requireManager, (req, res) => {
  try {
    const { title, description, year, start_date, end_date, categories } = req.body;

    if (!title || !year || !start_date || !end_date) {
      return res.status(400).json({ error: 'חסרים שדות חובה' });
    }

    const result = surveyQueries.create.run({
      title,
      description: description || '',
      year,
      created_by: req.session.user.id,
      start_date,
      end_date
    });

    const surveyId = result.lastInsertRowid;

    // הוספת קטגוריות אם קיימות
    if (categories && categories.length > 0) {
      categories.forEach(cat => {
        categoryQueries.create.run({
          survey_id: surveyId,
          name: cat.name,
          description: cat.description || '',
          max_votes: cat.max_votes || 3
        });
      });
    }

    res.status(201).json({ id: surveyId, message: 'סקר נוצר בהצלחה' });
  } catch (error) {
    console.error('Create survey error:', error);
    res.status(500).json({ error: 'שגיאה ביצירת סקר' });
  }
});

// עדכון סקר
app.put('/api/surveys/:id', requireManager, (req, res) => {
  try {
    const { title, description, start_date, end_date } = req.body;

    surveyQueries.update.run({
      id: req.params.id,
      title,
      description,
      start_date,
      end_date
    });

    res.json({ message: 'סקר עודכן בהצלחה' });
  } catch (error) {
    console.error('Update survey error:', error);
    res.status(500).json({ error: 'שגיאה בעדכון סקר' });
  }
});

// הפעלה/השבתה של סקר
app.put('/api/surveys/:id/toggle', requireManager, (req, res) => {
  try {
    surveyQueries.toggleActive.run(req.params.id);
    res.json({ message: 'סטטוס סקר שונה בהצלחה' });
  } catch (error) {
    console.error('Toggle survey error:', error);
    res.status(500).json({ error: 'שגיאה בשינוי סטטוס סקר' });
  }
});

// מחיקת סקר
app.delete('/api/surveys/:id', requireManager, (req, res) => {
  try {
    surveyQueries.delete.run(req.params.id);
    res.json({ message: 'סקר נמחק בהצלחה' });
  } catch (error) {
    console.error('Delete survey error:', error);
    res.status(500).json({ error: 'שגיאה במחיקת סקר' });
  }
});

// ============== נתיבי קטגוריות ==============

// הוספת קטגוריה לסקר
app.post('/api/surveys/:id/categories', requireManager, (req, res) => {
  try {
    const { name, description, max_votes } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'שם קטגוריה הוא שדה חובה' });
    }

    const result = categoryQueries.create.run({
      survey_id: req.params.id,
      name,
      description: description || '',
      max_votes: max_votes || 3
    });

    res.status(201).json({ id: result.lastInsertRowid, message: 'קטגוריה נוספה בהצלחה' });
  } catch (error) {
    console.error('Create category error:', error);
    res.status(500).json({ error: 'שגיאה בהוספת קטגוריה' });
  }
});

// עדכון קטגוריה
app.put('/api/categories/:id', requireManager, (req, res) => {
  try {
    const { name, description, max_votes } = req.body;

    categoryQueries.update.run({
      id: req.params.id,
      name,
      description,
      max_votes
    });

    res.json({ message: 'קטגוריה עודכנה בהצלחה' });
  } catch (error) {
    console.error('Update category error:', error);
    res.status(500).json({ error: 'שגיאה בעדכון קטגוריה' });
  }
});

// מחיקת קטגוריה
app.delete('/api/categories/:id', requireManager, (req, res) => {
  try {
    categoryQueries.delete.run(req.params.id);
    res.json({ message: 'קטגוריה נמחקה בהצלחה' });
  } catch (error) {
    console.error('Delete category error:', error);
    res.status(500).json({ error: 'שגיאה במחיקת קטגוריה' });
  }
});

// ============== נתיבי הצבעות ==============

// הצבעה
app.post('/api/votes', requireAuth, (req, res) => {
  try {
    const { survey_id, category_id, voted_for_id, comment } = req.body;
    const voter_id = req.session.user.id;

    // אל תאפשר להצביע לעצמך
    if (voter_id === voted_for_id) {
      return res.status(400).json({ error: 'לא ניתן להצביע לעצמך' });
    }

    // בדיקה שהסקר פעיל
    const survey = surveyQueries.findById.get(survey_id);
    if (!survey || !survey.is_active) {
      return res.status(400).json({ error: 'הסקר אינו פעיל' });
    }

    // בדיקה שהתאריך בטווח
    const now = new Date();
    const startDate = new Date(survey.start_date);
    const endDate = new Date(survey.end_date);
    if (now < startDate || now > endDate) {
      return res.status(400).json({ error: 'הסקר אינו פתוח להצבעה כרגע' });
    }

    // בדיקה שהקטגוריה שייכת לסקר
    const category = categoryQueries.findById.get(category_id);
    if (!category || category.survey_id !== survey_id) {
      return res.status(400).json({ error: 'קטגוריה לא תקינה' });
    }

    // בדיקה אם כבר הצביע לאותו עובד באותה קטגוריה
    const existingVote = voteQueries.checkExistingVote.get(voter_id, category_id, voted_for_id, survey_id);
    if (existingVote) {
      return res.status(400).json({ error: 'כבר הצבעת לעובד זה בקטגוריה זו' });
    }

    // בדיקה שלא חרג ממספר ההצבעות המקסימלי בקטגוריה
    const voteCount = voteQueries.countByVoterCategorySurvey.get(voter_id, category_id, survey_id);
    if (voteCount.count >= category.max_votes) {
      return res.status(400).json({ error: `ניתן להצביע לכל היותר ל-${category.max_votes} עובדים בקטגוריה זו` });
    }

    voteQueries.create.run({
      survey_id,
      category_id,
      voter_id,
      voted_for_id,
      comment: comment || null
    });

    res.status(201).json({ message: 'הצבעה נרשמה בהצלחה' });
  } catch (error) {
    console.error('Create vote error:', error);
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(400).json({ error: 'כבר הצבעת לעובד זה בקטגוריה זו' });
    }
    res.status(500).json({ error: 'שגיאה ברישום הצבעה' });
  }
});

// קבלת ההצבעות שלי בסקר
app.get('/api/surveys/:id/my-votes', requireAuth, (req, res) => {
  try {
    const votes = voteQueries.getByVoterAndSurvey.all(req.session.user.id, req.params.id);
    res.json(votes);
  } catch (error) {
    console.error('Get my votes error:', error);
    res.status(500).json({ error: 'שגיאה בקבלת הצבעות' });
  }
});

// ביטול הצבעה
app.delete('/api/votes/:survey_id/:category_id/:voted_for_id', requireAuth, (req, res) => {
  try {
    const { survey_id, category_id, voted_for_id } = req.params;
    const voter_id = req.session.user.id;

    // בדיקה שהסקר עדיין פעיל
    const survey = surveyQueries.findById.get(survey_id);
    if (!survey || !survey.is_active) {
      return res.status(400).json({ error: 'לא ניתן לבטל הצבעה - הסקר אינו פעיל' });
    }

    const deleteStmt = db.prepare(`
      DELETE FROM votes
      WHERE voter_id = ? AND survey_id = ? AND category_id = ? AND voted_for_id = ?
    `);
    deleteStmt.run(voter_id, survey_id, category_id, voted_for_id);

    res.json({ message: 'הצבעה בוטלה בהצלחה' });
  } catch (error) {
    console.error('Delete vote error:', error);
    res.status(500).json({ error: 'שגיאה בביטול הצבעה' });
  }
});

// ============== נתיבי תוצאות ==============

// קבלת תוצאות סקר (מנהלים בלבד)
app.get('/api/surveys/:id/results', requireManager, (req, res) => {
  try {
    const survey = surveyQueries.findById.get(req.params.id);
    if (!survey) {
      return res.status(404).json({ error: 'סקר לא נמצא' });
    }

    const categories = categoryQueries.getBySurvey.all(req.params.id);
    const results = voteQueries.getResults.all(req.params.id);
    const participationStats = voteQueries.getParticipationStats.get(req.params.id);

    // ארגון תוצאות לפי קטגוריות
    const resultsByCategory = {};
    categories.forEach(cat => {
      resultsByCategory[cat.id] = {
        category: cat,
        employees: []
      };
    });

    results.forEach(r => {
      if (resultsByCategory[r.category_id]) {
        resultsByCategory[r.category_id].employees.push({
          id: r.id,
          name: r.name,
          department: r.department,
          vote_count: r.vote_count
        });
      }
    });

    res.json({
      survey,
      categories: Object.values(resultsByCategory),
      participation: participationStats
    });
  } catch (error) {
    console.error('Get results error:', error);
    res.status(500).json({ error: 'שגיאה בקבלת תוצאות' });
  }
});

// קבלת עובדים מצטיינים (top N) לפי קטגוריה
app.get('/api/surveys/:surveyId/categories/:categoryId/top/:limit', requireManager, (req, res) => {
  try {
    const { surveyId, categoryId, limit } = req.params;
    const topEmployees = voteQueries.getTopByCategory.all(surveyId, categoryId, parseInt(limit) || 5);
    res.json(topEmployees);
  } catch (error) {
    console.error('Get top employees error:', error);
    res.status(500).json({ error: 'שגיאה בקבלת עובדים מצטיינים' });
  }
});

// ============== סטטיסטיקות (מנהל מערכת) ==============

app.get('/api/stats', requireAdmin, (req, res) => {
  try {
    const userStats = userQueries.countByRole.all();
    const totalSurveys = db.prepare('SELECT COUNT(*) as count FROM surveys').get();
    const activeSurveys = db.prepare('SELECT COUNT(*) as count FROM surveys WHERE is_active = 1').get();
    const totalVotes = db.prepare('SELECT COUNT(*) as count FROM votes').get();

    res.json({
      users: userStats,
      surveys: {
        total: totalSurveys.count,
        active: activeSurveys.count
      },
      totalVotes: totalVotes.count
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ error: 'שגיאה בקבלת סטטיסטיקות' });
  }
});

// Fallback לכל הנתיבים - החזרת הדף הראשי
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

app.listen(PORT, () => {
  console.log(`🚀 השרת פועל בכתובת http://localhost:${PORT}`);
  console.log(`📧 משתמש מנהל ברירת מחדל: admin@system.com`);
  console.log(`🔑 סיסמה: admin123`);
});
