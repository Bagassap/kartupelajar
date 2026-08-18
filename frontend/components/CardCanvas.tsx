"use client";

import { useEffect, useRef, useState } from "react";
import { StaticCanvas } from "fabric";
import jsPDF from "jspdf";
import type { Student } from "@/types/student";
import { CARD_WIDTH, CARD_HEIGHT, buildFrontCanvas, buildBackCanvas } from "@/lib/cardRenderer";

function makeResponsive(canvasEl: HTMLCanvasElement) {
  canvasEl.style.width = "100%";
  canvasEl.style.height = "auto";
  canvasEl.style.display = "block";
}

function downloadDataUrl(dataUrl: string, filename: string) {
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = filename;
  link.click();
}

interface CardCanvasProps {
  student: Student;
}

export default function CardCanvas({ student }: CardCanvasProps) {
  const frontRef = useRef<HTMLCanvasElement>(null);
  const backRef = useRef<HTMLCanvasElement>(null);
  const frontCanvasInstance = useRef<StaticCanvas | null>(null);
  const backCanvasInstance = useRef<StaticCanvas | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    if (!frontRef.current || !backRef.current) return;
    let cancelled = false;

    const front = new StaticCanvas(frontRef.current, {
      width: CARD_WIDTH,
      height: CARD_HEIGHT,
    });
    const back = new StaticCanvas(backRef.current, {
      width: CARD_WIDTH,
      height: CARD_HEIGHT,
    });
    frontCanvasInstance.current = front;
    backCanvasInstance.current = back;
    makeResponsive(frontRef.current);
    makeResponsive(backRef.current);

    setIsReady(false);
    Promise.all([buildFrontCanvas(front, student), buildBackCanvas(back, student)]).then(() => {
      if (!cancelled) setIsReady(true);
    });

    return () => {
      cancelled = true;
      front.dispose();
      back.dispose();
    };
  }, [student]);

  function handleDownloadPng(side: "front" | "back") {
    const canvas = side === "front" ? frontCanvasInstance.current : backCanvasInstance.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL({ format: "png", multiplier: 2 });
    downloadDataUrl(dataUrl, `kartu-${student.nis}-${side === "front" ? "depan" : "belakang"}.png`);
  }

  async function handleDownloadPdf() {
    if (!frontCanvasInstance.current || !backCanvasInstance.current) return;
    setIsExporting(true);
    try {
      const frontDataUrl = frontCanvasInstance.current.toDataURL({ format: "jpeg", quality: 0.92, multiplier: 2 });
      const backDataUrl = backCanvasInstance.current.toDataURL({ format: "jpeg", quality: 0.92, multiplier: 2 });

      const widthMm = 54;
      const heightMm = 85.6;
      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: [widthMm, heightMm] });
      pdf.addImage(frontDataUrl, "JPEG", 0, 0, widthMm, heightMm);
      pdf.addPage([widthMm, heightMm], "portrait");
      pdf.addImage(backDataUrl, "JPEG", 0, 0, widthMm, heightMm);
      pdf.save(`kartu-pelajar-${student.nis}.pdf`);
    } finally {
      setIsExporting(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start sm:justify-center">
        <div className="flex w-full max-w-70 flex-col gap-2">
          <p className="text-center text-sm font-medium text-zinc-600">
            Sisi Depan
          </p>
          <div className="overflow-hidden rounded-lg shadow-lg">
            <canvas ref={frontRef} />
          </div>
          <button
            type="button"
            onClick={() => handleDownloadPng("front")}
            disabled={!isReady}
            className="rounded-md border border-zinc-300 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 disabled:opacity-50"
          >
            Download PNG (Depan)
          </button>
        </div>

        <div className="flex w-full max-w-70 flex-col gap-2">
          <p className="text-center text-sm font-medium text-zinc-600">
            Sisi Belakang
          </p>
          <div className="overflow-hidden rounded-lg shadow-lg">
            <canvas ref={backRef} />
          </div>
          <button
            type="button"
            onClick={() => handleDownloadPng("back")}
            disabled={!isReady}
            className="rounded-md border border-zinc-300 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 disabled:opacity-50"
          >
            Download PNG (Belakang)
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={handleDownloadPdf}
        disabled={!isReady || isExporting}
        className="mx-auto w-fit rounded-md bg-zinc-900 px-6 py-2.5 text-sm font-medium text-white hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isExporting ? "Menyiapkan PDF..." : "Download sebagai PDF (2 sisi)"}
      </button>
    </div>
  );
}
