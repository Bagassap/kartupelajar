CREATE TABLE IF NOT EXISTS students (
  id SERIAL PRIMARY KEY,
  nama VARCHAR(150) NOT NULL,
  nis VARCHAR(50) NOT NULL UNIQUE,
  nisn VARCHAR(50) NOT NULL,
  tempat_lahir VARCHAR(100) NOT NULL,
  tanggal_lahir DATE NOT NULL,
  jenis_kelamin VARCHAR(20) NOT NULL,
  alamat_sekolah TEXT NOT NULL,
  no_telp_sekolah VARCHAR(30) NOT NULL,
  foto_path VARCHAR(255),
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('admin', 'siswa')),
  student_id INTEGER UNIQUE REFERENCES students(id) ON DELETE CASCADE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);
