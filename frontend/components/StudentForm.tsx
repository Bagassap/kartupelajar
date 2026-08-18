"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import PhotoUpload from "./PhotoUpload";
import { createStudent } from "@/lib/api";
import type { JenisKelamin } from "@/types/student";

interface FormValues {
  nama: string;
  nis: string;
  nisn: string;
  tempat_lahir: string;
  tanggal_lahir: string;
  jenis_kelamin: JenisKelamin | "";
  alamat_sekolah: string;
  no_telp_sekolah: string;
  foto: File | null;
}

const inputClass =
  "w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 shadow-sm focus:border-zinc-500 focus:outline-none";
const labelClass = "text-sm font-medium text-zinc-700";
const errorClass = "text-xs text-red-600";

export default function StudentForm() {
  const router = useRouter();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      nama: "",
      nis: "",
      nisn: "",
      tempat_lahir: "",
      tanggal_lahir: "",
      jenis_kelamin: "",
      alamat_sekolah: "",
      no_telp_sekolah: "",
      foto: null,
    },
  });

  async function onSubmit(values: FormValues) {
    setSubmitError(null);
    setIsSubmitting(true);
    try {
      const student = await createStudent({
        nama: values.nama,
        nis: values.nis,
        nisn: values.nisn,
        tempat_lahir: values.tempat_lahir,
        tanggal_lahir: values.tanggal_lahir,
        jenis_kelamin: values.jenis_kelamin as JenisKelamin,
        alamat_sekolah: values.alamat_sekolah,
        no_telp_sekolah: values.no_telp_sekolah,
        foto: values.foto,
      });
      router.push(`/preview?id=${student.id}`);
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Gagal menyimpan data siswa. Coba lagi.";
      setSubmitError(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <label className={labelClass} htmlFor="nama">Nama Lengkap</label>
        <input
          id="nama"
          className={inputClass}
          placeholder="Nama lengkap siswa"
          {...register("nama", { required: "Nama wajib diisi" })}
        />
        {errors.nama && <p className={errorClass}>{errors.nama.message}</p>}
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-1">
          <label className={labelClass} htmlFor="nis">NIS</label>
          <input
            id="nis"
            className={inputClass}
            placeholder="Nomor Induk Siswa"
            {...register("nis", {
              required: "NIS wajib diisi",
              pattern: { value: /^[0-9]+$/, message: "NIS hanya boleh berisi angka" },
            })}
          />
          {errors.nis && <p className={errorClass}>{errors.nis.message}</p>}
        </div>

        <div className="flex flex-col gap-1">
          <label className={labelClass} htmlFor="nisn">NISN</label>
          <input
            id="nisn"
            className={inputClass}
            placeholder="Nomor Induk Siswa Nasional"
            {...register("nisn", {
              required: "NISN wajib diisi",
              pattern: { value: /^[0-9]+$/, message: "NISN hanya boleh berisi angka" },
            })}
          />
          {errors.nisn && <p className={errorClass}>{errors.nisn.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-1">
          <label className={labelClass} htmlFor="tempat_lahir">Tempat Lahir</label>
          <input
            id="tempat_lahir"
            className={inputClass}
            placeholder="Kota kelahiran"
            {...register("tempat_lahir", { required: "Tempat lahir wajib diisi" })}
          />
          {errors.tempat_lahir && <p className={errorClass}>{errors.tempat_lahir.message}</p>}
        </div>

        <div className="flex flex-col gap-1">
          <label className={labelClass} htmlFor="tanggal_lahir">Tanggal Lahir</label>
          <input
            id="tanggal_lahir"
            type="date"
            className={inputClass}
            {...register("tanggal_lahir", { required: "Tanggal lahir wajib diisi" })}
          />
          {errors.tanggal_lahir && <p className={errorClass}>{errors.tanggal_lahir.message}</p>}
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <label className={labelClass} htmlFor="jenis_kelamin">Jenis Kelamin</label>
        <select
          id="jenis_kelamin"
          className={inputClass}
          {...register("jenis_kelamin", { required: "Jenis kelamin wajib dipilih" })}
        >
          <option value="">Pilih jenis kelamin</option>
          <option value="Laki-laki">Laki-laki</option>
          <option value="Perempuan">Perempuan</option>
        </select>
        {errors.jenis_kelamin && <p className={errorClass}>{errors.jenis_kelamin.message}</p>}
      </div>

      <div className="flex flex-col gap-1">
        <label className={labelClass} htmlFor="alamat_sekolah">Alamat Sekolah</label>
        <textarea
          id="alamat_sekolah"
          rows={2}
          className={inputClass}
          placeholder="Alamat lengkap sekolah"
          {...register("alamat_sekolah", { required: "Alamat sekolah wajib diisi" })}
        />
        {errors.alamat_sekolah && <p className={errorClass}>{errors.alamat_sekolah.message}</p>}
      </div>

      <div className="flex flex-col gap-1">
        <label className={labelClass} htmlFor="no_telp_sekolah">No. Telp. Sekolah</label>
        <input
          id="no_telp_sekolah"
          className={inputClass}
          placeholder="Nomor telepon sekolah"
          {...register("no_telp_sekolah", { required: "No. telp. sekolah wajib diisi" })}
        />
        {errors.no_telp_sekolah && <p className={errorClass}>{errors.no_telp_sekolah.message}</p>}
      </div>

      <Controller
        name="foto"
        control={control}
        rules={{ required: "Foto siswa wajib diunggah" }}
        render={({ field }) => (
          <PhotoUpload
            value={field.value}
            onChange={field.onChange}
            error={errors.foto?.message}
          />
        )}
      />

      {submitError && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {submitError}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="mt-2 w-fit rounded-md bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? "Menyimpan..." : "Simpan & Buat Kartu"}
      </button>
    </form>
  );
}
