export type JenisKelamin = "Laki-laki" | "Perempuan";

export interface Student {
  id: number;
  nama: string;
  nis: string;
  nisn: string;
  tempat_lahir: string;
  tanggal_lahir: string;
  jenis_kelamin: JenisKelamin;
  alamat_sekolah: string;
  no_telp_sekolah: string;
  foto_path: string | null;
  created_at: string;
  updated_at: string;
}

export interface StudentFormValues {
  nama: string;
  nis: string;
  nisn: string;
  tempat_lahir: string;
  tanggal_lahir: string;
  jenis_kelamin: JenisKelamin;
  alamat_sekolah: string;
  no_telp_sekolah: string;
  foto: FileList | null;
}
