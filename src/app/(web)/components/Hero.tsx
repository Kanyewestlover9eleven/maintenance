// src/app/components/Hero.tsx
"use client";

import Image from "next/image";
import Link from "next/link";

export default function Hero() {
  return (
    <section className="relative h-[90vh] flex items-center justify-center text-center overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0">
        <Image
          src="/dayakchamber.png"
          alt="Construction site"
          fill
          className="object-cover brightness-75"
          priority
          sizes="100vw"
        />
      </div>

      {/* Overlay */}
      <div className="absolute inset-0 bg-black/40"></div>

      {/* Content */}
      <div className="relative z-10 max-w-3xl px-4 space-y-8">
        <h1 className="text-4xl md:text-6xl font-extrabold text-white leading-tight">
          Dayak Chamber of Commerce and Industry
        </h1>
        <p className="text-xl text-white/90 max-w-2xl mx-auto">
          Empowering the Dayak business community through advocacy, development, and sustainable growth
        </p>
        <Link
          href="/contact"
          className="inline-block bg-[#4DAA57] hover:bg-[#3d8a46] text-white font-semibold px-8 py-4 rounded-lg transition-all duration-300 transform hover:scale-105 shadow-lg"
        >
          Register
        </Link>
      </div>
    </section>
  );
}