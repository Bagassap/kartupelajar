"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpDown,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  Filter,
  GraduationCap,
  Hash,
  IdCard,
  Loader2,
  Mars,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserPlus,
  Users,
  Venus,
  X,
} from "lucide-react";
import AppHeader from "@/components/AppHeader";
import { useAuth } from "@/lib/AuthContext";
import { deleteStudent, getPhotoUrl, listStudents } from "@/lib/api";
import { downloadCardPdf } from "@/lib/cardRenderer";
import type { Student } from "@/types/student";

const PAGE_SIZE = 10;

const listVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.04 } },
};

const rowVariants = {
  hidden: { opacity: 0, y: 6 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.25 } },
};

const dotPattern = (color: string) => ({
  backgroundImage: `radial-gradient(circle, ${color} 1px, transparent 1px)`,
  backgroundSize: "16px 16px",
});

function formatTanggalSingkat(dateString: string) {
  return new Date(dateString).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function ProgressRing({ percent, color }: { percent: number; color: string }) {
  const size = 64;
  const radius = (size - 6) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percent / 100) * circumference;
  return (
    <div className="relative h-16 w-16 shrink-0">
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} stroke="#e5e7eb" strokeWidth={6} fill="none" />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={6}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-zinc-900">
        {percent}%
      </span>
    </div>
  );
}

export default function Home() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"terbaru" | "nama">("terbaru");
  const [page, setPage] = useState(1);
  const [prevSearch, setPrevSearch] = useState(search);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [downloadingId, setDownloadingId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [bulkDeleting, setBulkDeleting] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    if (user.role !== "admin") {
      router.replace("/kartu");
      return;
    }
    let cancelled = false;
    listStudents()
      .then((data) => {
        if (!cancelled) setStudents(data);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [authLoading, user, router]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const base = q
      ? students.filter((s) => s.nama.toLowerCase().includes(q) || s.nis.toLowerCase().includes(q))
      : students;
    return [...base].sort((a, b) => {
      if (sortBy === "nama") return a.nama.localeCompare(b.nama);
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
  }, [students, search, sortBy]);

  if (search !== prevSearch) {
    setPrevSearch(search);
    setPage(1);
  }

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pagedList = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const totalCount = students.length;
  const lakiCount = students.filter((s) => s.jenis_kelamin === "Laki-laki").length;
  const perempuanCount = students.filter((s) => s.jenis_kelamin === "Perempuan").length;
  const lakiPercent = totalCount > 0 ? Math.round((lakiCount / totalCount) * 100) : 0;

  const allSelected = pagedList.length > 0 && pagedList.every((s) => selected.has(s.id));

  function toggleSelectAll() {
    setSelected((prev) => {
      if (allSelected) {
        const next = new Set(prev);
        pagedList.forEach((s) => next.delete(s.id));
        return next;
      }
      const next = new Set(prev);
      pagedList.forEach((s) => next.add(s.id));
      return next;
    });
  }

  function toggleSelect(id: number) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function handleDownload(student: Student) {
    setDownloadingId(student.id);
    try {
      await downloadCardPdf(student);
    } finally {
      setDownloadingId(null);
    }
  }

  async function handleDelete(student: Student) {
    if (!confirm(`Hapus data siswa ${student.nama} (NIS ${student.nis})?`)) return;
    setDeletingId(student.id);
    try {
      await deleteStudent(student.id);
      setStudents((prev) => prev.filter((s) => s.id !== student.id));
      setSelected((prev) => {
        const next = new Set(prev);
        next.delete(student.id);
        return next;
      });
    } finally {
      setDeletingId(null);
    }
  }

  async function handleBulkDelete() {
    if (!confirm(`Hapus ${selected.size} siswa terpilih?`)) return;
    setBulkDeleting(true);
    try {
      await Promise.allSettled(Array.from(selected).map((id) => deleteStudent(id)));
      setStudents((prev) => prev.filter((s) => !selected.has(s.id)));
      setSelected(new Set());
    } finally {
      setBulkDeleting(false);
    }
  }

  if (authLoading || !user || user.role !== "admin") {
    return (
      <div className="flex flex-1 items-center justify-center">
        <Loader2 size={24} className="animate-spin text-green-700" />
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col bg-zinc-50">
      <AppHeader />
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="relative mb-5 overflow-hidden rounded-3xl bg-white p-5 shadow-sm sm:p-6"
        >
          <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.035]" style={dotPattern("rgba(21,128,61,0.9)")} />
          <div className="pointer-events-none absolute -top-14 -right-14 h-44 w-44 rounded-full bg-green-600/10 blur-3xl" />

          <div className="relative flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div className="flex items-center gap-4">
              <motion.span
                initial={{ scale: 0.6, opacity: 0, rotate: -15 }}
                animate={{ scale: 1, opacity: 1, rotate: 0 }}
                whileHover={{ scale: 1.08, rotate: 6 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-green-600 to-green-800 text-white shadow-sm"
              >
                <IdCard size={24} />
                <motion.span
                  animate={{ opacity: [1, 0.4, 1] }}
                  transition={{ duration: 1.6, repeat: Infinity }}
                  className="absolute -right-0.5 -bottom-0.5 h-3.5 w-3.5 rounded-full bg-green-400 ring-2 ring-white"
                />
              </motion.span>
              <div>
                <p className="flex items-center gap-1.5 text-xs font-semibold text-green-700">
                  <Sparkles size={12} />
                  Manajemen Siswa
                </p>
                <h1 className="text-2xl font-bold text-zinc-900">Data Siswa</h1>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-zinc-600">
                  <ShieldCheck size={13} className="text-zinc-400" />
                  Kelola data siswa dan unduh kartu pelajar digital
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="flex items-center gap-2.5 rounded-full bg-green-50 py-1.5 pr-3.5 pl-1.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-700">
                  <Users size={16} />
                </span>
                <span className="text-left leading-tight">
                  <span className="block text-xs font-bold text-green-700">{totalCount} Siswa</span>
                  <span className="block text-[10px] text-green-700/70">Terdaftar</span>
                </span>
              </span>
              <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                <Link
                  href="/input"
                  className="flex w-fit items-center gap-2 rounded-xl bg-green-700 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-green-800"
                >
                  <UserPlus size={16} />
                  Tambah Siswa
                </Link>
              </motion.div>
            </div>
          </div>
        </motion.div>

        {/* Filter / search card */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="relative mb-5 overflow-hidden rounded-3xl bg-white p-4 shadow-sm sm:p-5"
        >
          <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.025]" style={dotPattern("rgba(21,128,61,0.9)")} />
          <div className="relative flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="flex items-center gap-1.5 text-sm font-bold text-zinc-900">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-green-100 text-green-700">
                  <Filter size={13} />
                </span>
                Daftar Siswa <span className="font-medium text-zinc-400">({filtered.length})</span>
              </p>
              <p className="mt-1 ml-9 text-xs text-zinc-500">Cari dan urutkan data siswa dengan cepat</p>
            </div>
            <div className="flex flex-1 flex-wrap items-center gap-2 sm:justify-end">
              <div className="relative w-full sm:max-w-xs">
                <Search size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-zinc-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari nama atau NIS..."
                  className="w-full rounded-xl border border-transparent bg-zinc-100 py-2.5 pr-8 pl-9 text-sm text-zinc-900 transition-shadow focus:border-green-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-green-600/20"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 text-zinc-400 hover:text-red-600"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
              <div className="relative shrink-0">
                <ArrowUpDown size={13} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-zinc-400" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  className="appearance-none rounded-xl border border-transparent bg-zinc-100 py-2.5 pr-3 pl-8 text-xs font-semibold text-zinc-600 transition-shadow focus:border-green-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-green-600/20"
                >
                  <option value="terbaru">Terbaru</option>
                  <option value="nama">Nama A-Z</option>
                </select>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Analytics card */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="relative mb-5 overflow-hidden rounded-3xl bg-white p-5 shadow-sm"
        >
          <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.03]" style={dotPattern("rgba(21,128,61,0.9)")} />
          <div aria-hidden className="pointer-events-none absolute -top-12 -right-12 h-44 w-44 rounded-full bg-green-600/10 blur-3xl" />

          <div className="relative grid grid-cols-1 gap-4 sm:grid-cols-[auto_1fr] sm:items-center">
            <div className="flex items-center gap-4">
              <ProgressRing percent={lakiPercent} color="#3b82f6" />
              <div>
                <div className="mb-1 flex items-center gap-1.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-green-100 text-green-700">
                    <Users size={12} />
                  </span>
                  <p className="text-xs font-bold tracking-widest text-zinc-400 uppercase">Rasio Jenis Kelamin</p>
                </div>
                <p className="text-xs text-zinc-600">
                  <span className="font-bold text-zinc-900">{lakiCount}</span> laki-laki dari {totalCount} siswa
                </p>
              </div>
            </div>

            <motion.div
              initial="hidden"
              animate="visible"
              variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.08, delayChildren: 0.15 } } }}
              className="grid grid-cols-3 gap-3 border-t border-zinc-100 pt-4 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-6"
            >
              {[
                { label: "Total Siswa", caption: "Semua data terdaftar", icon: Users, gradient: "from-green-600 to-green-800", value: totalCount },
                { label: "Laki-laki", caption: "Siswa terdaftar", icon: Mars, gradient: "from-blue-500 to-blue-700", value: lakiCount },
                { label: "Perempuan", caption: "Siswa terdaftar", icon: Venus, gradient: "from-pink-500 to-pink-700", value: perempuanCount },
              ].map((stat) => (
                <motion.div
                  key={stat.label}
                  variants={{ hidden: { opacity: 0, y: 8 }, visible: { opacity: 1, y: 0, transition: { duration: 0.3 } } }}
                  whileHover={{ y: -3 }}
                  className={`relative min-w-0 overflow-hidden rounded-2xl bg-linear-to-br p-3.5 text-white shadow-sm transition-shadow hover:shadow-md ${stat.gradient}`}
                >
                  <div aria-hidden className="pointer-events-none absolute inset-0 opacity-20" style={dotPattern("rgba(255,255,255,0.7)")} />
                  <div className="relative min-w-0">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/20 backdrop-blur-sm">
                      <stat.icon size={15} />
                    </span>
                    <p className="mt-2 text-lg font-bold">{stat.value}</p>
                    <p className="truncate text-[10px] font-semibold text-white/80">{stat.label}</p>
                    <p className="truncate text-[9px] text-white/60">{stat.caption}</p>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </motion.div>

        {/* Bulk selection bar */}
        <AnimatePresence>
          {selected.size > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-3 flex items-center justify-between overflow-hidden rounded-xl bg-green-50 px-4 py-2.5"
            >
              <p className="text-sm font-medium text-green-700">{selected.size} siswa dipilih</p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setSelected(new Set())}
                  className="text-xs font-semibold text-zinc-600 hover:text-zinc-900"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleBulkDelete}
                  disabled={bulkDeleting}
                  className="flex items-center gap-1 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-700 disabled:opacity-60"
                >
                  {bulkDeleting ? <Loader2 size={12} className="animate-spin" /> : <Trash2 size={12} />}
                  Hapus Terpilih
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Table */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="overflow-hidden rounded-3xl bg-white shadow-sm"
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-zinc-200 bg-zinc-50">
                <tr>
                  <th className="w-10 px-4 py-3">
                    <input
                      type="checkbox"
                      checked={allSelected}
                      onChange={toggleSelectAll}
                      className="h-4 w-4 rounded border-zinc-300 accent-green-700"
                    />
                  </th>
                  <th className="px-4 py-3 text-xs font-bold tracking-wide text-zinc-500 uppercase">Siswa</th>
                  <th className="px-4 py-3 text-xs font-bold tracking-wide text-zinc-500 uppercase">NIS / NISN</th>
                  <th className="px-4 py-3 text-xs font-bold tracking-wide text-zinc-500 uppercase">TTL</th>
                  <th className="px-4 py-3 text-xs font-bold tracking-wide text-zinc-500 uppercase">Jenis Kelamin</th>
                  <th className="px-4 py-3 text-xs font-bold tracking-wide text-zinc-500 uppercase">Aksi</th>
                </tr>
              </thead>
              <motion.tbody initial="hidden" animate="visible" variants={listVariants}>
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-12 text-center">
                      <div className="flex flex-col items-center gap-2 text-zinc-500">
                        <Loader2 size={22} className="animate-spin text-green-700" />
                        Memuat data siswa...
                      </div>
                    </td>
                  </tr>
                ) : pagedList.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-12 text-center">
                      <div className="flex flex-col items-center gap-2 text-zinc-500">
                        <Users size={26} className="text-zinc-300" />
                        {students.length === 0 ? "Belum ada data siswa" : "Tidak ditemukan"}
                        {students.length === 0 && (
                          <Link href="/input" className="mt-1 text-xs font-semibold text-green-700 underline">
                            Tambah siswa pertama
                          </Link>
                        )}
                      </div>
                    </td>
                  </tr>
                ) : (
                  pagedList.map((student) => {
                    const photoUrl = getPhotoUrl(student.foto_path);
                    return (
                      <motion.tr
                        key={student.id}
                        variants={rowVariants}
                        className="border-b border-zinc-100 transition-colors last:border-0 hover:bg-zinc-50"
                      >
                        <td className="px-4 py-3">
                          <input
                            type="checkbox"
                            checked={selected.has(student.id)}
                            onChange={() => toggleSelect(student.id)}
                            className="h-4 w-4 rounded border-zinc-300 accent-green-700"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2.5">
                            {photoUrl ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={photoUrl}
                                alt={student.nama}
                                className="h-9 w-9 shrink-0 rounded-full object-cover"
                              />
                            ) : (
                              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-green-700 text-xs font-bold text-white">
                                {student.nama.slice(0, 2).toUpperCase()}
                              </span>
                            )}
                            <div className="min-w-0">
                              <p className="truncate font-medium text-zinc-900">{student.nama}</p>
                              <p className="flex items-center gap-1 text-xs text-zinc-400">
                                <GraduationCap size={11} />
                                Siswa
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <p className="flex items-center gap-1 font-mono text-xs text-zinc-700">
                            <Hash size={11} className="text-zinc-400" />
                            {student.nis}
                          </p>
                          <p className="mt-0.5 font-mono text-xs text-zinc-400">{student.nisn}</p>
                        </td>
                        <td className="px-4 py-3 text-xs text-zinc-600">
                          <span className="flex items-center gap-1">
                            <Calendar size={11} className="text-zinc-400" />
                            {student.tempat_lahir}, {formatTanggalSingkat(student.tanggal_lahir)}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${
                              student.jenis_kelamin === "Laki-laki" ? "bg-blue-50 text-blue-700" : "bg-pink-50 text-pink-700"
                            }`}
                          >
                            {student.jenis_kelamin === "Laki-laki" ? <Mars size={12} /> : <Venus size={12} />}
                            {student.jenis_kelamin}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.92 }}>
                              <Link
                                href={`/preview?id=${student.id}`}
                                className="flex items-center gap-1 rounded-lg bg-zinc-100 px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-200"
                              >
                                <Eye size={12} />
                                Lihat
                              </Link>
                            </motion.div>
                            <motion.button
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.92 }}
                              type="button"
                              onClick={() => handleDownload(student)}
                              disabled={downloadingId === student.id}
                              className="flex items-center gap-1 rounded-lg bg-green-700 px-2.5 py-1.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-green-800 disabled:opacity-60"
                            >
                              {downloadingId === student.id ? (
                                <Loader2 size={12} className="animate-spin" />
                              ) : (
                                <Download size={12} />
                              )}
                              Kartu
                            </motion.button>
                            <motion.button
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.92 }}
                              type="button"
                              onClick={() => handleDelete(student)}
                              disabled={deletingId === student.id}
                              className="flex items-center gap-1 rounded-lg bg-red-50 px-2.5 py-1.5 text-xs font-bold text-red-600 transition-colors hover:bg-red-100 disabled:opacity-60"
                            >
                              {deletingId === student.id ? (
                                <Loader2 size={12} className="animate-spin" />
                              ) : (
                                <Trash2 size={12} />
                              )}
                            </motion.button>
                          </div>
                        </td>
                      </motion.tr>
                    );
                  })
                )}
              </motion.tbody>
            </table>
          </div>

          {filtered.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-100 px-5 py-3">
              <span className="text-xs font-semibold text-zinc-400">
                Menampilkan {(page - 1) * PAGE_SIZE + 1}-{Math.min(page * PAGE_SIZE, filtered.length)} dari{" "}
                {filtered.length} siswa
              </span>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-zinc-400">
                  Halaman {page} dari {totalPages}
                </span>
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1}
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-zinc-100 text-zinc-600 transition-colors hover:bg-zinc-200 disabled:opacity-40"
                >
                  <ChevronLeft size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page >= totalPages}
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-zinc-100 text-zinc-600 transition-colors hover:bg-zinc-200 disabled:opacity-40"
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
