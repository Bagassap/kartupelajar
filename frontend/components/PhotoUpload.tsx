"use client";

import { useEffect, useMemo, useRef, useState } from "react";

const MAX_SIZE_BYTES = 10 * 1024 * 1024;
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];

interface PhotoUploadProps {
  value: File | null;
  onChange: (file: File | null) => void;
  error?: string;
}

export default function PhotoUpload({ value, onChange, error }: PhotoUploadProps) {
  const [localError, setLocalError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const previewUrl = useMemo(() => (value ? URL.createObjectURL(value) : null), [value]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function handleFile(file: File | null) {
    setLocalError(null);
    if (!file) {
      onChange(null);
      return;
    }
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setLocalError("Format foto harus JPG, PNG, atau WEBP.");
      return;
    }
    if (file.size > MAX_SIZE_BYTES) {
      setLocalError("Ukuran foto maksimal 10MB.");
      return;
    }
    onChange(file);
  }

  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-medium text-zinc-700">
        Foto Siswa
      </label>
      <div className="flex items-center gap-4">
        <div className="flex h-28 w-24 items-center justify-center overflow-hidden rounded-md border border-dashed border-zinc-300 bg-zinc-50">
          {previewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={previewUrl} alt="Preview foto siswa" className="h-full w-full object-cover" />
          ) : (
            <span className="px-2 text-center text-xs text-zinc-400">Belum ada foto</span>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPTED_TYPES.join(",")}
            onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
            className="text-sm file:mr-3 file:rounded-md file:border-0 file:bg-zinc-900 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-white hover:file:bg-zinc-700"
          />
          {value && (
            <button
              type="button"
              onClick={() => {
                handleFile(null);
                if (inputRef.current) inputRef.current.value = "";
              }}
              className="w-fit text-xs text-red-600 hover:underline"
            >
              Hapus foto
            </button>
          )}
        </div>
      </div>
      {(localError || error) && (
        <p className="text-xs text-red-600">{localError || error}</p>
      )}
    </div>
  );
}
