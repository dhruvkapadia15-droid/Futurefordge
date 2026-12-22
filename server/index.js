const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const jwt = require("jsonwebtoken");
const { industries, stats, trends } = require("./data");
const {
  getAllLearnings,
  getLearningById,
  createLearning,
  markHelpful,
  getLearningStats,
  getAllQuestions,
  createQuestion,
  answerQuestion,
  createAdmin,
  getAllContacts,
  createContact,
  getUserByEmail,
  getUserById,
  createUser,
  verifyUser,
  updateUserPassword,
  isAdmin,
  hasAdmins,
} = require("./database");

const app = express();
const PORT = process.env.PORT || 5001;

// CLIENT_ORIGIN can be a single URL or a comma-separated list, e.g.
// "https://your-site.netlify.app,http://localhost:5173"
const CLIENT_ORIGINS = (process.env.CLIENT_ORIGIN || "http://localhost:5173,http://127.0.0.1:5173,https://dhruvkapadia15-droid.github.io")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // allow non-browser requests (curl, server-to-server) with no origin header
      if (!origin || CLIENT_ORIGINS.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());

const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-change-this";

function getAuthenticatedUser(req) {
  const token = req.cookies && req.cookies.ff_token;
  if (!token) return null;

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    return getUserById(payload.id);
  } catch {
    return null;
  }
}

function requireAdmin(req, res, next) {
  const user = getAuthenticatedUser(req);
  if (!user) {
    return res.status(401).json({ error: "Authentication required." });
  }
  if (!isAdmin(user.email)) {
    return res.status(403).json({ error: "Admin access required." });
  }
  req.authUser = user;
  next();
}

const isProd = process.env.NODE_ENV === "production";

const bootstrapAdminEmail = process.env.BOOTSTRAP_ADMIN_EMAIL?.trim().toLowerCase();
const bootstrapAdminPassword = process.env.BOOTSTRAP_ADMIN_PASSWORD;

if (bootstrapAdminEmail && bootstrapAdminPassword) {
  let bootstrapUser = getUserByEmail(bootstrapAdminEmail);
  if (!bootstrapUser) {
    bootstrapUser = createUser({
      name: "Administrator",
      email: bootstrapAdminEmail,
      password: bootstrapAdminPassword,
    });
  } else {
    bootstrapUser = updateUserPassword(bootstrapAdminEmail, bootstrapAdminPassword);
  }

  if (bootstrapUser && !isAdmin(bootstrapAdminEmail)) {
    createAdmin(bootstrapAdminEmail);
  }
}

// In production, the frontend (Netlify) and backend (Render) live on different
// domains, so the auth cookie must be sameSite:"none" + secure:true or the
// browser will silently refuse to send/store it on cross-site requests.
// In local dev, both run on localhost, so "lax" + non-secure works fine.
function authCookieOptions() {
  return {
    httpOnly: true,
    sameSite: isProd ? "none" : "lax",
    secure: isProd,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/",
  };
}

app.get("/", (_req, res) => {
  res.json({ status: "ok", service: "FutureForge API", health: "/api/health" });
});

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", message: "FutureForge API is running" });
});

app.get("/api/industries", (_req, res) => {
  res.json(industries);
});

app.get("/api/industries/:id", (req, res) => {
  const industry = industries.find((i) => i.id === req.params.id);
  if (!industry) {
    return res.status(404).json({ error: "Industry not found" });
  }
  res.json(industry);
});

app.get("/api/stats", (_req, res) => {
  res.json(stats);
});

app.get("/api/trends", (_req, res) => {
  res.json(trends);
});

app.get("/api/learnings", (req, res) => {
  const { industry } = req.query;
  res.json(getAllLearnings(industry || null));
});

app.get("/api/learnings/stats", (_req, res) => {
  res.json(getLearningStats());
});

app.get("/api/learnings/:id", (req, res) => {
  const learning = getLearningById(req.params.id);
  if (!learning) {
    return res.status(404).json({ error: "Learning not found" });
  }
  res.json(learning);
});

app.post("/api/learnings", (req, res) => {
  const { author_name, industry, title, challenge, solution, lesson } = req.body;

  if (!author_name || !industry || !title || !challenge || !solution || !lesson) {
    return res.status(400).json({
      error: "All fields are required: name, industry, title, challenge, solution, lesson",
    });
  }

  const learning = createLearning({
    author_name,
    industry,
    title,
    challenge,
    solution,
    lesson,
  });

  res.status(201).json({
    success: true,
    message: `Awesome, ${author_name}! Your learning is now live for others to read.`,
    data: learning,
  });
});

app.post("/api/learnings/:id/helpful", (req, res) => {
  const learning = getLearningById(req.params.id);
  if (!learning) {
    return res.status(404).json({ error: "Learning not found" });
  }
  const updated = markHelpful(req.params.id);
  res.json({ success: true, helpful_count: updated.helpful_count });
});

app.post("/api/questions", (req, res) => {
  const { name, email, topic, question } = req.body;

  if (!name || !email || !topic || !question) {
    return res.status(400).json({ error: "All fields are required: name, email, topic, question" });
  }

  const savedQuestion = createQuestion({ name, email, topic, question });
  res.status(201).json({
    success: true,
    message: "Your question has been saved. We will add an answer soon.",
    data: savedQuestion,
  });
});

app.post("/api/auth/register", (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ error: "Name, email and password are required." });
  }

  if (getUserByEmail(email)) {
    return res.status(409).json({ error: "Email already registered." });
  }

  const user = createUser({ name, email, password });
  // sign jwt and set httpOnly cookie
  const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: "7d" });
  res.cookie("ff_token", token, authCookieOptions());

  res.status(201).json({ success: true, message: "Account created successfully.", data: { id: user.id, name: user.name, email: user.email } });
});

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }

  const user = verifyUser(email, password);
  if (!user) {
    return res.status(401).json({ error: "Invalid email or password." });
  }

  if (isAdmin(user.email)) {
    return res.status(403).json({ error: "Admin accounts must use the Admin Login page." });
  }

  const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: "7d" });
  res.cookie("ff_token", token, authCookieOptions());

  const role = isAdmin(user.email) ? "admin" : "visitor";
  res.json({ success: true, message: "Login successful.", data: { id: user.id, name: user.name, email: user.email, role } });
});

app.post("/api/auth/bootstrap-admin", (req, res) => {
  if (hasAdmins()) {
    return res.status(409).json({ error: "An admin account is already configured." });
  }

  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: "Name, email and password are required." });
  }

  let user = getUserByEmail(email);
  if (!user) {
    user = createUser({ name, email, password });
  } else {
    user = updateUserPassword(email, password);
  }

  if (!isAdmin(email)) {
    createAdmin(email);
  }

  const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: "7d" });
  res.cookie("ff_token", token, authCookieOptions());

  res.json({
    success: true,
    message: "Admin account configured.",
    data: { id: user.id, name: user.name, email: user.email, role: "admin" },
  });
});

app.post("/api/auth/admin-login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }

  const user = verifyUser(email, password);
  if (!user) {
    return res.status(401).json({ error: "Invalid admin email or password." });
  }

  if (!isAdmin(user.email)) {
    return res.status(403).json({ error: "This account is not authorized as an admin." });
  }

  const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: "7d" });
  res.cookie("ff_token", token, authCookieOptions());

  res.json({
    success: true,
    message: "Admin login successful.",
    data: { id: user.id, name: user.name, email: user.email, role: "admin" },
  });
});

app.get("/api/auth/me", (req, res) => {
  const token = req.cookies && req.cookies.ff_token;
  if (!token) return res.status(401).json({ error: "Not authenticated" });
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const user = getUserById(payload.id);
    if (!user) return res.status(401).json({ error: "User not found" });
    res.json({ success: true, data: { ...user, role: isAdmin(user.email) ? "admin" : "visitor" } });
  } catch (err) {
    return res.status(401).json({ error: "Invalid token" });
  }
});

app.post("/api/auth/logout", (_req, res) => {
  res.clearCookie("ff_token", { path: "/", sameSite: isProd ? "none" : "lax", secure: isProd });
  res.json({ success: true, message: "Logged out" });
});

app.post("/api/admins", (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ error: "Admin email is required." });
  }

  if (hasAdmins()) {
    return requireAdmin(req, res, () => {
      const admin = createAdmin(email);
      res.status(201).json({
        success: true,
        message: `${email} is now an admin.`,
        data: admin,
      });
    });
  }

  const admin = createAdmin(email);
  res.status(201).json({
    success: true,
    message: `${email} is now an admin.`,
    data: admin,
  });
});

app.get("/api/admins/status", (_req, res) => {
  res.json({ hasAdmins: hasAdmins() });
});

app.get("/api/admins/verify", requireAdmin, (req, res) => {
  res.json({ isAdmin: isAdmin(req.authUser.email) });
});

app.get("/api/questions", (_req, res) => {
  res.json(getAllQuestions());
});

app.post("/api/questions/:id/answer", requireAdmin, (req, res) => {
  const { answer } = req.body;
  const questionId = req.params.id;

  if (!answer) {
    return res.status(400).json({ error: "Answer is required." });
  }

  const updatedQuestion = answerQuestion(questionId, answer);
  if (!updatedQuestion) {
    return res.status(404).json({ error: "Question not found." });
  }

  res.json({
    success: true,
    message: "Answer added successfully.",
    data: updatedQuestion,
  });
});

app.post("/api/contact", (req, res) => {
  const { name, email, company, message } = req.body;
  if (!name || !email || !message) {
    return res.status(400).json({ error: "Name, email, and message are required" });
  }

  const savedContact = createContact({ name, email, company, message });

  res.status(201).json({
    success: true,
    message: `Thank you, ${name}! We'll reach out to ${email} soon.`,
    data: savedContact,
  });
});

app.get("/api/contacts", (_req, res) => {
  res.json(getAllContacts());
});

app.listen(PORT, () => {
  console.log(`FutureForge API running on http://localhost:${PORT}`);
});
