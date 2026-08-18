"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import AppHeader from "@/components/AppHeader";
import CardCanvas from "@/components/CardCanvas";
import { useAuth } from "@/lib/AuthContext";
import { getStudent } from "@/lib/api";
import type { Student } from "@/types/student";

function PreviewContent() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const [student, setStudent] = useState<Student | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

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
    if (!id) {
      Promise.resolve().then(() => setLoading(false));
      return;
    }
    getStudent(id)
      .then(setStudent)
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [authLoading, user, router, id]);

  if (authLoading || !user || user.role !== "admin" || loading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <Loader2 size={24} className="animate-spin text-green-700" />
      </div>
    );
  }

  if (!id || notFound || !student) {
    return (
      <div className="flex flex-1 flex-col">
        <AppHeader />
        <div className="mx-auto w-full max-w-2xl px-6 py-12 text-center">
          <p className="text-zinc-600">
            {id ? "Data siswa tidak ditemukan." : "Tidak ada data siswa yang dipilih."}
          </p>
          <Link href="/input" className="mt-4 inline-block text-sm font-medium underline">
            Kembali ke form input
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col">
      <AppHeader />
      <div className="mx-auto w-full max-w-3xl px-6 py-12">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-zinc-900">
              Preview Kartu Pelajar
            </h1>
            <p className="mt-1 text-sm text-zinc-600">
              {student.nama} &middot; NIS {student.nis}
            </p>
          </div>
          <Link href="/input" className="text-sm font-medium underline">
            Buat kartu lain
          </Link>
        </div>
        <CardCanvas student={student} />
      </div>
    </div>
  );
}

export default function PreviewPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-1 items-center justify-center">
          <Loader2 size={24} className="animate-spin text-green-700" />
        </div>
      }
    >
      <PreviewContent />
    </Suspense>
  );
}
