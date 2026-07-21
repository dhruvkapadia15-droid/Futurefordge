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
  isAdmin,
  hasAdmins,
} = require("./database");

const app = express();
const PORT = process.env.PORT || 5000;

const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:5173";

app.use(cors({ origin: CLIENT_ORIGIN, credentials: true }));
app.use(express.json());
app.use(cookieParser());

const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-change-this";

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
  res.cookie("ff_token", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/",
  });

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

  const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: "7d" });
  res.cookie("ff_token", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/",
  });

  res.json({ success: true, message: "Login successful.", data: { id: user.id, name: user.name, email: user.email } });
});

app.get("/api/auth/me", (req, res) => {
  const token = req.cookies && req.cookies.ff_token;
  if (!token) return res.status(401).json({ error: "Not authenticated" });
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const user = getUserById(payload.id);
    if (!user) return res.status(401).json({ error: "User not found" });
    res.json({ success: true, data: user });
  } catch (err) {
    return res.status(401).json({ error: "Invalid token" });
  }
});

app.post("/api/auth/logout", (_req, res) => {
  res.clearCookie("ff_token", { path: "/" });
  res.json({ success: true, message: "Logged out" });
});

app.post("/api/admins", (req, res) => {
  const { email, requesterEmail } = req.body;

  if (!email) {
    return res.status(400).json({ error: "Admin email is required." });
  }

  if (hasAdmins() && !isAdmin(requesterEmail)) {
    return res.status(403).json({ error: "Only an admin can add another admin." });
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

app.get("/api/admins/verify", (req, res) => {
  const email = req.query.email;
  if (!email) {
    return res.status(400).json({ error: "Email is required for verification." });
  }

  res.json({ isAdmin: isAdmin(email) });
});

app.get("/api/questions", (_req, res) => {
  res.json(getAllQuestions());
});

app.post("/api/questions/:id/answer", (req, res) => {
  const { answer, requesterEmail } = req.body;
  const questionId = req.params.id;

  if (!answer || !requesterEmail) {
    return res.status(400).json({ error: "Answer and requesterEmail are required." });
  }

  if (!isAdmin(requesterEmail)) {
    return res.status(403).json({ error: "Only an admin can add answers." });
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
