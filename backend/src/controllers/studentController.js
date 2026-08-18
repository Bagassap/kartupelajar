const fs = require("fs");
const path = require("path");
const pool = require("../config/db");

const REQUIRED_FIELDS = [
  "nama",
  "nis",
  "nisn",
  "tempat_lahir",
  "tanggal_lahir",
  "jenis_kelamin",
  "alamat_sekolah",
  "no_telp_sekolah",
];

function validateBody(body) {
  const missing = REQUIRED_FIELDS.filter((field) => !body[field] || String(body[field]).trim() === "");
  return missing;
}

function removeUploadedFile(file) {
  if (file) {
    fs.unlink(file.path, () => {});
  }
}

async function listStudents(req, res) {
  try {
    const result = await pool.query(
      "SELECT * FROM students ORDER BY created_at DESC"
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: "Gagal mengambil data siswa", error: err.message });
  }
}

async function getStudent(req, res) {
  const { id } = req.params;
  try {
    const result = await pool.query("SELECT * FROM students WHERE id = $1", [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Siswa tidak ditemukan" });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: "Gagal mengambil data siswa", error: err.message });
  }
}

async function getMyStudent(req, res) {
  const { studentId } = req.user;
  if (!studentId) {
    return res.status(404).json({ message: "Akun ini tidak terhubung ke data siswa" });
  }
  try {
    const result = await pool.query("SELECT * FROM students WHERE id = $1", [studentId]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Siswa tidak ditemukan" });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: "Gagal mengambil data siswa", error: err.message });
  }
}

async function createStudent(req, res) {
  const missing = validateBody(req.body);
  if (missing.length > 0) {
    removeUploadedFile(req.file);
    return res.status(400).json({ message: `Field wajib belum diisi: ${missing.join(", ")}` });
  }

  const {
    nama,
    nis,
    nisn,
    tempat_lahir,
    tanggal_lahir,
    jenis_kelamin,
    alamat_sekolah,
    no_telp_sekolah,
  } = req.body;
  const foto_path = req.file ? `/uploads/${req.file.filename}` : null;

  try {
    const result = await pool.query(
      `INSERT INTO students
        (nama, nis, nisn, tempat_lahir, tanggal_lahir, jenis_kelamin, alamat_sekolah, no_telp_sekolah, foto_path)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [nama, nis, nisn, tempat_lahir, tanggal_lahir, jenis_kelamin, alamat_sekolah, no_telp_sekolah, foto_path]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    removeUploadedFile(req.file);
    if (err.code === "23505") {
      return res.status(409).json({ message: "NIS sudah terdaftar" });
    }
    res.status(500).json({ message: "Gagal menyimpan data siswa", error: err.message });
  }
}

async function updateStudent(req, res) {
  const { id } = req.params;
  const missing = validateBody(req.body);
  if (missing.length > 0) {
    removeUploadedFile(req.file);
    return res.status(400).json({ message: `Field wajib belum diisi: ${missing.join(", ")}` });
  }

  const {
    nama,
    nis,
    nisn,
    tempat_lahir,
    tanggal_lahir,
    jenis_kelamin,
    alamat_sekolah,
    no_telp_sekolah,
  } = req.body;

  try {
    const existing = await pool.query("SELECT * FROM students WHERE id = $1", [id]);
    if (existing.rows.length === 0) {
      removeUploadedFile(req.file);
      return res.status(404).json({ message: "Siswa tidak ditemukan" });
    }

    const oldFotoPath = existing.rows[0].foto_path;
    const foto_path = req.file ? `/uploads/${req.file.filename}` : oldFotoPath;

    const result = await pool.query(
      `UPDATE students SET
        nama = $1, nis = $2, nisn = $3, tempat_lahir = $4, tanggal_lahir = $5,
        jenis_kelamin = $6, alamat_sekolah = $7, no_telp_sekolah = $8, foto_path = $9,
        updated_at = NOW()
       WHERE id = $10
       RETURNING *`,
      [nama, nis, nisn, tempat_lahir, tanggal_lahir, jenis_kelamin, alamat_sekolah, no_telp_sekolah, foto_path, id]
    );

    if (req.file && oldFotoPath) {
      const oldFilePath = path.join(__dirname, "..", "uploads", path.basename(oldFotoPath));
      fs.unlink(oldFilePath, () => {});
    }

    res.json(result.rows[0]);
  } catch (err) {
    removeUploadedFile(req.file);
    if (err.code === "23505") {
      return res.status(409).json({ message: "NIS sudah terdaftar" });
    }
    res.status(500).json({ message: "Gagal memperbarui data siswa", error: err.message });
  }
}

async function deleteStudent(req, res) {
  const { id } = req.params;
  try {
    const result = await pool.query("DELETE FROM students WHERE id = $1 RETURNING *", [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Siswa tidak ditemukan" });
    }
    const fotoPath = result.rows[0].foto_path;
    if (fotoPath) {
      const filePath = path.join(__dirname, "..", "uploads", path.basename(fotoPath));
      fs.unlink(filePath, () => {});
    }
    res.json({ message: "Siswa berhasil dihapus" });
  } catch (err) {
    res.status(500).json({ message: "Gagal menghapus data siswa", error: err.message });
  }
}

module.exports = {
  listStudents,
  getStudent,
  getMyStudent,
  createStudent,
  updateStudent,
  deleteStudent,
};
