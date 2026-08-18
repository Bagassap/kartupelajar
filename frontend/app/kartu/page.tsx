"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import AppHeader from "@/components/AppHeader";
import CardCanvas from "@/components/CardCanvas";
import { useAuth } from "@/lib/AuthContext";
import { getMyStudent } from "@/lib/api";
import type { Student } from "@/types/student";

export default function KartuSayaPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [student, setStudent] = useState<Student | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    if (user.role !== "siswa") {
      router.replace("/");
      return;
    }
    getMyStudent()
      .then(setStudent)
      .catch(() => setError("Data kartu pelajar Anda tidak ditemukan."))
      .finally(() => setLoading(false));
  }, [authLoading, user, router]);

  if (authLoading || (loading && !error)) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <Loader2 size={24} className="animate-spin text-green-700" />
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col">
      <AppHeader />
      <div className="mx-auto w-full max-w-3xl px-6 py-12">
        <h1 className="text-2xl font-bold text-zinc-900">Kartu Pelajar Saya</h1>
        <p className="mt-1 text-sm text-zinc-600">
          Lihat dan unduh kartu pelajar digital Anda.
        </p>

        <div className="mt-8">
          {error && <p className="text-sm text-red-600">{error}</p>}
          {student && <CardCanvas student={student} />}
        </div>
      </div>
    </div>
  );
}
