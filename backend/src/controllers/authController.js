const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const pool = require("../config/db");

function toPublicUser(user) {
  return {
    id: user.id,
    username: user.username,
    role: user.role,
    studentId: user.student_id,
  };
}

function signToken(user) {
  return jwt.sign(
    { sub: user.id, username: user.username, role: user.role, studentId: user.student_id },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
}

async function login(req, res) {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ message: "Username dan password wajib diisi" });
  }

  try {
    const result = await pool.query("SELECT * FROM users WHERE username = $1", [username]);
    const user = result.rows[0];
    if (!user) {
      return res.status(401).json({ message: "Username atau password salah" });
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ message: "Username atau password salah" });
    }

    const token = signToken(user);
    res.json({ token, user: toPublicUser(user) });
  } catch (err) {
    res.status(500).json({ message: "Gagal login", error: err.message });
  }
}

async function me(req, res) {
  try {
    const result = await pool.query("SELECT * FROM users WHERE id = $1", [req.user.sub]);
    const user = result.rows[0];
    if (!user) {
      return res.status(404).json({ message: "User tidak ditemukan" });
    }
    res.json(toPublicUser(user));
  } catch (err) {
    res.status(500).json({ message: "Gagal mengambil data user", error: err.message });
  }
}

module.exports = { login, me };
