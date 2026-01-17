const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');
const path = require('path');

const db = new Database(path.join(__dirname, '../data/workplace.db'));

// יצירת טבלאות
function initializeDatabase() {
  // טבלת משתמשים
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'employee',
      department TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      is_active INTEGER DEFAULT 1
    )
  `);

  // טבלת סקרים
  db.exec(`
    CREATE TABLE IF NOT EXISTS surveys (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      year INTEGER NOT NULL,
      created_by INTEGER NOT NULL,
      start_date DATETIME NOT NULL,
      end_date DATETIME NOT NULL,
      is_active INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (created_by) REFERENCES users(id)
    )
  `);

  // טבלת קטגוריות דירוג
  db.exec(`
    CREATE TABLE IF NOT EXISTS rating_categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      survey_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      description TEXT,
      max_votes INTEGER DEFAULT 3,
      FOREIGN KEY (survey_id) REFERENCES surveys(id) ON DELETE CASCADE
    )
  `);

  // טבלת הצבעות
  db.exec(`
    CREATE TABLE IF NOT EXISTS votes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      survey_id INTEGER NOT NULL,
      category_id INTEGER NOT NULL,
      voter_id INTEGER NOT NULL,
      voted_for_id INTEGER NOT NULL,
      comment TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (survey_id) REFERENCES surveys(id) ON DELETE CASCADE,
      FOREIGN KEY (category_id) REFERENCES rating_categories(id) ON DELETE CASCADE,
      FOREIGN KEY (voter_id) REFERENCES users(id),
      FOREIGN KEY (voted_for_id) REFERENCES users(id),
      UNIQUE(survey_id, category_id, voter_id, voted_for_id)
    )
  `);

  // יצירת מנהל מערכת ברירת מחדל אם לא קיים
  const adminExists = db.prepare('SELECT id FROM users WHERE role = ?').get('admin');
  if (!adminExists) {
    const hashedPassword = bcrypt.hashSync('admin123', 10);
    db.prepare(`
      INSERT INTO users (email, password, name, role, department)
      VALUES (?, ?, ?, ?, ?)
    `).run('admin@system.com', hashedPassword, 'מנהל מערכת', 'admin', 'הנהלה');
    console.log('נוצר משתמש מנהל מערכת ברירת מחדל: admin@system.com / admin123');
  }
}

// פונקציות משתמשים
const userQueries = {
  create: db.prepare(`
    INSERT INTO users (email, password, name, role, department)
    VALUES (@email, @password, @name, @role, @department)
  `),

  findByEmail: db.prepare('SELECT * FROM users WHERE email = ?'),

  findById: db.prepare('SELECT id, email, name, role, department, created_at, is_active FROM users WHERE id = ?'),

  getAll: db.prepare('SELECT id, email, name, role, department, created_at, is_active FROM users ORDER BY name'),

  getAllActive: db.prepare('SELECT id, email, name, role, department FROM users WHERE is_active = 1 ORDER BY name'),

  getEmployees: db.prepare(`
    SELECT id, email, name, role, department
    FROM users
    WHERE role IN ('employee', 'manager') AND is_active = 1
    ORDER BY name
  `),

  update: db.prepare(`
    UPDATE users SET name = @name, department = @department, role = @role
    WHERE id = @id
  `),

  updatePassword: db.prepare('UPDATE users SET password = ? WHERE id = ?'),

  toggleActive: db.prepare('UPDATE users SET is_active = NOT is_active WHERE id = ?'),

  delete: db.prepare('DELETE FROM users WHERE id = ?'),

  countByRole: db.prepare('SELECT role, COUNT(*) as count FROM users GROUP BY role')
};

// פונקציות סקרים
const surveyQueries = {
  create: db.prepare(`
    INSERT INTO surveys (title, description, year, created_by, start_date, end_date)
    VALUES (@title, @description, @year, @created_by, @start_date, @end_date)
  `),

  findById: db.prepare(`
    SELECT s.*, u.name as creator_name
    FROM surveys s
    JOIN users u ON s.created_by = u.id
    WHERE s.id = ?
  `),

  getAll: db.prepare(`
    SELECT s.*, u.name as creator_name
    FROM surveys s
    JOIN users u ON s.created_by = u.id
    ORDER BY s.created_at DESC
  `),

  getActive: db.prepare(`
    SELECT s.*, u.name as creator_name
    FROM surveys s
    JOIN users u ON s.created_by = u.id
    WHERE s.is_active = 1
    AND datetime('now') BETWEEN s.start_date AND s.end_date
  `),

  update: db.prepare(`
    UPDATE surveys
    SET title = @title, description = @description, start_date = @start_date, end_date = @end_date
    WHERE id = @id
  `),

  toggleActive: db.prepare('UPDATE surveys SET is_active = NOT is_active WHERE id = ?'),

  delete: db.prepare('DELETE FROM surveys WHERE id = ?')
};

// פונקציות קטגוריות
const categoryQueries = {
  create: db.prepare(`
    INSERT INTO rating_categories (survey_id, name, description, max_votes)
    VALUES (@survey_id, @name, @description, @max_votes)
  `),

  getBySurvey: db.prepare('SELECT * FROM rating_categories WHERE survey_id = ?'),

  findById: db.prepare('SELECT * FROM rating_categories WHERE id = ?'),

  update: db.prepare(`
    UPDATE rating_categories
    SET name = @name, description = @description, max_votes = @max_votes
    WHERE id = @id
  `),

  delete: db.prepare('DELETE FROM rating_categories WHERE id = ?')
};

// פונקציות הצבעות
const voteQueries = {
  create: db.prepare(`
    INSERT INTO votes (survey_id, category_id, voter_id, voted_for_id, comment)
    VALUES (@survey_id, @category_id, @voter_id, @voted_for_id, @comment)
  `),

  getByVoterAndSurvey: db.prepare(`
    SELECT v.*, u.name as voted_for_name, c.name as category_name
    FROM votes v
    JOIN users u ON v.voted_for_id = u.id
    JOIN rating_categories c ON v.category_id = c.id
    WHERE v.voter_id = ? AND v.survey_id = ?
  `),

  countByVoterCategorySurvey: db.prepare(`
    SELECT COUNT(*) as count FROM votes
    WHERE voter_id = ? AND category_id = ? AND survey_id = ?
  `),

  checkExistingVote: db.prepare(`
    SELECT id FROM votes
    WHERE voter_id = ? AND category_id = ? AND voted_for_id = ? AND survey_id = ?
  `),

  getResults: db.prepare(`
    SELECT
      u.id,
      u.name,
      u.department,
      c.id as category_id,
      c.name as category_name,
      COUNT(v.id) as vote_count
    FROM votes v
    JOIN users u ON v.voted_for_id = u.id
    JOIN rating_categories c ON v.category_id = c.id
    WHERE v.survey_id = ?
    GROUP BY u.id, c.id
    ORDER BY c.id, vote_count DESC
  `),

  getTopByCategory: db.prepare(`
    SELECT
      u.id,
      u.name,
      u.department,
      COUNT(v.id) as vote_count
    FROM votes v
    JOIN users u ON v.voted_for_id = u.id
    WHERE v.survey_id = ? AND v.category_id = ?
    GROUP BY u.id
    ORDER BY vote_count DESC
    LIMIT ?
  `),

  deleteByVoterAndCategory: db.prepare(`
    DELETE FROM votes WHERE voter_id = ? AND category_id = ? AND survey_id = ?
  `),

  getParticipationStats: db.prepare(`
    SELECT
      COUNT(DISTINCT voter_id) as total_voters,
      (SELECT COUNT(*) FROM users WHERE is_active = 1 AND role IN ('employee', 'manager')) as total_employees
    FROM votes WHERE survey_id = ?
  `)
};

module.exports = {
  db,
  initializeDatabase,
  userQueries,
  surveyQueries,
  categoryQueries,
  voteQueries
};
