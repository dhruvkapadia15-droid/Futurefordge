const Database = require("better-sqlite3");
const crypto = require("crypto");
const path = require("path");

// On Render (or similar), set DB_PATH to a file inside your mounted persistent
// disk, e.g. DB_PATH=/data/futureforge.db — otherwise the database resets on
// every redeploy since the regular filesystem is not persistent there.
const dbPath = process.env.DB_PATH || path.join(__dirname, "futureforge.db");
const db = new Database(dbPath);

db.exec(`
  CREATE TABLE IF NOT EXISTS learnings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    author_name TEXT NOT NULL,
    industry TEXT NOT NULL,
    title TEXT NOT NULL,
    challenge TEXT NOT NULL,
    solution TEXT NOT NULL,
    lesson TEXT NOT NULL,
    helpful_count INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now'))
  )
`);

const count = db.prepare("SELECT COUNT(*) as total FROM learnings").get();
if (count.total === 0) {
  const insert = db.prepare(`
    INSERT INTO learnings (author_name, industry, title, challenge, solution, lesson, helpful_count)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const seeds = [
    [
      "Rahul Sharma",
      "manufacturing",
      "Surviving Supply Chain Shock in 2024",
      "Our main supplier in Asia shut down for 3 months. Production was at risk.",
      "We quickly onboarded 2 backup suppliers in Europe and built a local inventory buffer for critical parts.",
      "Never rely on a single supplier. Always have Plan B ready before crisis hits.",
      12,
    ],
    [
      "Priya Mehta",
      "technology",
      "How We Handled AI Ethics at Our Startup",
      "Our AI product was making biased hiring recommendations. We almost lost a big client.",
      "We built an AI audit board, added bias testing in CI/CD, and published transparency reports.",
      "Ethics isn't optional in AI. Build it in from day one, not after a scandal.",
      18,
    ],
    [
      "James Carter",
      "healthcare",
      "Telehealth Rollout Lessons",
      "Rural patients couldn't access our new telehealth platform due to poor internet.",
      "We partnered with local clinics as hub points and offered offline-first appointment booking.",
      "Technology alone doesn't solve access. Meet people where they are.",
      9,
    ],
  ];

  for (const row of seeds) {
    insert.run(...row);
  }
}

db.exec(`
  CREATE TABLE IF NOT EXISTS questions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    topic TEXT NOT NULL,
    question TEXT NOT NULL,
    answer TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS admins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    created_at TEXT DEFAULT (datetime('now'))
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now'))
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS contacts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    company TEXT,
    message TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now'))
  )
`);

const qCount = db.prepare("SELECT COUNT(*) as total FROM questions").get();
if (qCount.total === 0) {
  const insertQuestion = db.prepare(`
    INSERT INTO questions (name, email, topic, question, answer)
    VALUES (?, ?, ?, ?, ?)
  `);

  const questionSeeds = [
    [
      "Aditi Rao",
      "aditi@example.com",
      "Study Guidance",
      "How can I use real project examples for my college assignment?",
      "Start by mapping each topic from your assignment to a real problem and then explain the solution using clear steps.",
    ],
    [
      "Rahul Verma",
      "rahul@example.com",
      "Career Advice",
      "Which skills should I learn for a career in technology?",
      "Focus on problem-solving, communication, and a strong grasp of one technical area like AI, web, or mobile development.",
    ],
  ];

  for (const row of questionSeeds) {
    insertQuestion.run(...row);
  }
}

function getAllAdmins() {
  return db.prepare("SELECT * FROM admins ORDER BY created_at DESC").all();
}

function getAdminByEmail(email) {
  return db.prepare("SELECT * FROM admins WHERE email = ?").get(email);
}

function createAdmin(email) {
  const result = db.prepare("INSERT OR IGNORE INTO admins (email) VALUES (?)").run(email);
  return getAdminByEmail(email);
}

function hasAdmins() {
  return db.prepare("SELECT COUNT(*) as total FROM admins").get().total > 0;
}

function getAllLearnings(industry) {
  if (industry) {
    return db
      .prepare("SELECT * FROM learnings WHERE industry = ? ORDER BY created_at DESC")
      .all(industry);
  }
  return db.prepare("SELECT * FROM learnings ORDER BY created_at DESC").all();
}

function getLearningById(id) {
  return db.prepare("SELECT * FROM learnings WHERE id = ?").get(id);
}

function createLearning({ author_name, industry, title, challenge, solution, lesson }) {
  const result = db
    .prepare(`
      INSERT INTO learnings (author_name, industry, title, challenge, solution, lesson)
      VALUES (?, ?, ?, ?, ?, ?)
    `)
    .run(author_name, industry, title, challenge, solution, lesson);

  return getLearningById(result.lastInsertRowid);
}

function markHelpful(id) {
  db.prepare("UPDATE learnings SET helpful_count = helpful_count + 1 WHERE id = ?").run(id);
  return getLearningById(id);
}

function getAllQuestions() {
  return db.prepare("SELECT * FROM questions ORDER BY created_at DESC").all();
}

function getQuestionById(id) {
  return db.prepare("SELECT * FROM questions WHERE id = ?").get(id);
}

function createQuestion({ name, email, topic, question }) {
  const result = db
    .prepare(`
      INSERT INTO questions (name, email, topic, question)
      VALUES (?, ?, ?, ?)
    `)
    .run(name, email, topic, question);

  return getQuestionById(result.lastInsertRowid);
}

function answerQuestion(id, answer) {
  db.prepare("UPDATE questions SET answer = ? WHERE id = ?").run(answer, id);
  return getQuestionById(id);
}

function getAllContacts() {
  return db.prepare("SELECT * FROM contacts ORDER BY created_at DESC").all();
}

function createContact({ name, email, company, message }) {
  const result = db
    .prepare(`
      INSERT INTO contacts (name, email, company, message)
      VALUES (?, ?, ?, ?)
    `)
    .run(name, email, company, message);

  return db.prepare("SELECT * FROM contacts WHERE id = ?").get(result.lastInsertRowid);
}

function getAllAdminEmails() {
  return db.prepare("SELECT email FROM admins ORDER BY created_at DESC").all();
}

function hashPassword(password) {
  return crypto.createHash("sha256").update(password).digest("hex");
}

function getUserByEmail(email) {
  if (!email) return null;
  return db.prepare("SELECT * FROM users WHERE email = ?").get(email.toLowerCase());
}

function getUserById(id) {
  if (!id) return null;
  return db.prepare("SELECT id, name, email, created_at FROM users WHERE id = ?").get(id);
}

function createUser({ name, email, password }) {
  const password_hash = hashPassword(password);
  const result = db
    .prepare("INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)")
    .run(name, email.toLowerCase(), password_hash);
  return getUserByEmail(email);
}

function verifyUser(email, password) {
  const user = getUserByEmail(email);
  if (!user) return null;
  if (user.password_hash !== hashPassword(password)) return null;
  return user;
}

function updateUserPassword(email, password) {
  if (!email || !password) return null;
  db.prepare("UPDATE users SET password_hash = ? WHERE email = ?")
    .run(hashPassword(password), email.toLowerCase());
  return getUserByEmail(email);
}

function isAdmin(email) {
  if (!email) return false;
  return !!db.prepare("SELECT 1 FROM admins WHERE email = ?").get(email);
}

function getLearningStats() {
  const total = db.prepare("SELECT COUNT(*) as count FROM learnings").get().count;
  const contributors = db
    .prepare("SELECT COUNT(DISTINCT author_name) as count FROM learnings")
    .get().count;
  const helpful = db
    .prepare("SELECT COALESCE(SUM(helpful_count), 0) as total FROM learnings")
    .get().total;
  return { total, contributors, helpful };
}

module.exports = {
  getAllLearnings,
  getLearningById,
  createLearning,
  markHelpful,
  getLearningStats,
  getAllQuestions,
  getQuestionById,
  createQuestion,
  answerQuestion,
  getAllAdmins,
  getAdminByEmail,
  createAdmin,
  hasAdmins,
  isAdmin,
  getUserByEmail,
  createUser,
  verifyUser,
  updateUserPassword,
  getAllContacts,
  createContact,
  getUserById,
};
