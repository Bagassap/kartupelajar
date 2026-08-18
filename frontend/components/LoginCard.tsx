"use client";

import Image from "next/image";
import { motion, type Variants } from "framer-motion";
import { LoginForm } from "./LoginForm";

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 24, scale: 0.96 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
  },
};

const imageVariants: Variants = {
  hidden: { opacity: 0, scale: 0.8, y: 12 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] },
  },
};

export function LoginCard() {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={cardVariants}
      className="relative z-10 flex w-full max-w-235 flex-col gap-3 rounded-[36px] bg-white p-4 shadow-[0_0_0_1px_rgba(21,128,61,0.14),0_4px_16px_rgba(0,0,0,0.06),0_20px_56px_rgba(6,95,70,0.12),0_40px_100px_rgba(0,80,40,0.07)] sm:flex-row-reverse sm:gap-4 sm:p-5"
    >
      <div
        className="relative overflow-hidden rounded-3xl px-6 py-5 sm:w-75 sm:shrink-0 sm:px-8 sm:py-10"
        style={{
          backgroundImage:
            "radial-gradient(ellipse at 75% 10%, rgba(34,197,94,0.45), transparent 50%), linear-gradient(160deg, #22c55e 0%, #15803d 45%, #14532d 72%, #052e16 100%)",
        }}
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.12]"
          style={{
            backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)",
            backgroundSize: "18px 18px",
          }}
        />
        <div className="pointer-events-none absolute -top-16 -left-16 hidden h-48 w-48 rounded-full bg-green-400/40 blur-3xl sm:block" />
        <div className="pointer-events-none absolute -right-16 -bottom-20 hidden h-56 w-56 rounded-full bg-green-300/25 blur-3xl sm:block" />

        <div className="relative z-10 flex flex-row items-center gap-3 sm:flex-col sm:gap-0 sm:text-center">
          <motion.div
            variants={imageVariants}
            className="relative flex shrink-0 items-center justify-center"
          >
            <motion.div
              className="absolute h-24 w-20 rounded-full bg-green-300/35 blur-2xl sm:h-52 sm:w-44"
              animate={{ scale: [1, 1.12, 1], opacity: [0.45, 0.85, 0.45] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            />
            <Image
              src="/depan.jpg"
              alt="Kartu Pelajar - Sisi Depan"
              width={1285}
              height={2001}
              priority
              className="relative h-40 w-auto rounded-xl sm:h-72"
              style={{
                boxShadow: "0 6px 18px rgba(0,0,0,0.45), 0 0 0 4px rgba(255,255,255,0.15)",
              }}
            />
          </motion.div>

          <div className="relative z-10 sm:mt-6">
            <p className="hidden text-[9.5px] font-semibold tracking-[0.22em] text-white/50 uppercase sm:block">
              Kartu Pelajar Digital
            </p>

            <h1 className="mt-0.5 hidden text-[1.6rem] leading-[1.2] font-bold tracking-wide text-white sm:block">
              Identitas
              <br />
              <span
                style={{
                  background: "linear-gradient(90deg, #ECFDF5 20%, #86efac 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}
              >
                Siswa Digital
              </span>
            </h1>
            <h1 className="text-base font-semibold text-white sm:hidden">Kartu Pelajar Digital</h1>

            <div
              className="mx-auto mt-4 hidden h-px w-16 sm:block"
              style={{
                background:
                  "linear-gradient(90deg, transparent, rgba(134,239,172,0.9), rgba(21,128,61,0.7), transparent)",
              }}
            />

            <div className="mt-5 hidden sm:flex sm:justify-center">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/18 bg-white/[0.07] px-3.5 py-1.5 text-[9.5px] font-medium tracking-[0.12em] text-white/75 uppercase">
                <span className="h-1 w-1 shrink-0 rounded-full bg-green-300/80" />
                SMK Ma&apos;arif NU 01 Limpung
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-center rounded-3xl bg-white px-8 py-10 sm:px-12 sm:py-14">
        <h2 className="text-2xl font-semibold text-black">Selamat Datang</h2>
        <p className="mt-2 text-sm text-black/55">
          Masuk ke akun Anda untuk mengakses kartu pelajar digital
        </p>

        <LoginForm />

        <p className="mt-8 text-center text-xs text-black/35">
          &copy; {new Date().getFullYear()} Kartu Pelajar Digital &middot; SMK Ma&apos;arif NU 01
          Limpung
        </p>
      </div>
    </motion.div>
  );
}
