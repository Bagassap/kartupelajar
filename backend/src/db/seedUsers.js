const bcrypt = require("bcryptjs");
const pool = require("../config/db");

const ADMIN_USERNAME = "12121212";
const ADMIN_PASSWORD = "12121212";
const SEED_STUDENT_NIS = "21212121";

async function upsertUser({ username, password, role, studentId }) {
  const passwordHash = await bcrypt.hash(password, 10);
  await pool.query(
    `INSERT INTO users (username, password_hash, role, student_id)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (username) DO UPDATE
       SET password_hash = EXCLUDED.password_hash,
           role = EXCLUDED.role,
           student_id = EXCLUDED.student_id`,
    [username, passwordHash, role, studentId]
  );
}

async function seed() {
  try {
    await upsertUser({
      username: ADMIN_USERNAME,
      password: ADMIN_PASSWORD,
      role: "admin",
      studentId: null,
    });
    console.log(`Admin siap. username=${ADMIN_USERNAME} password=${ADMIN_PASSWORD}`);

    const studentResult = await pool.query("SELECT id, nama FROM students WHERE nis = $1", [
      SEED_STUDENT_NIS,
    ]);
    const student = studentResult.rows[0];
    if (!student) {
      console.log(
        `Siswa dengan NIS ${SEED_STUDENT_NIS} tidak ditemukan — lewati pembuatan akun siswa.`
      );
      return;
    }

    await upsertUser({
      username: SEED_STUDENT_NIS,
      password: SEED_STUDENT_NIS,
      role: "siswa",
      studentId: student.id,
    });
    console.log(
      `Akun siswa siap untuk ${student.nama}. username=${SEED_STUDENT_NIS} password=${SEED_STUDENT_NIS}`
    );
  } catch (err) {
    console.error("Seed gagal:", err.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

seed();
