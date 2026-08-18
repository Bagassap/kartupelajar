"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import AppHeader from "@/components/AppHeader";
import StudentForm from "@/components/StudentForm";
import { useAuth } from "@/lib/AuthContext";

export default function InputPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    if (user.role !== "admin") {
      router.replace("/kartu");
    }
  }, [loading, user, router]);

  if (loading || !user || user.role !== "admin") {
    return (
      <div className="flex flex-1 items-center justify-center">
        <Loader2 size={24} className="animate-spin text-green-700" />
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col">
      <AppHeader />
      <div className="mx-auto w-full max-w-2xl px-6 py-12">
        <h1 className="text-2xl font-bold text-zinc-900">
          Input Data Siswa
        </h1>
        <p className="mt-1 text-sm text-zinc-600">
          Isi data siswa dan unggah foto untuk membuat kartu pelajar digital.
        </p>
        <div className="mt-8">
          <StudentForm />
        </div>
      </div>
    </div>
  );
}
