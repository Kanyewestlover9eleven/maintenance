// src/app/components/Navbar.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Menu, X } from "lucide-react";

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Directories", href: "/directories" },
    { name: "Media", href: "/media" },
    { name: "Activities", href: "/activities" },
    { name: "Facilities", href: "/facilities" },
    { name: "Register", href: "/contact" },
  ];

  return (
    <nav className="flex items-center justify-between p-4 bg-[#4B5043] text-[#FDFFFC] sticky top-0 z-50 shadow-md">
      {/* Left side: logo */}
      <Link href="/" className="flex items-center gap-2">
        <div className="relative w-10 h-10 md:w-12 md:h-12">
          <Image
            src="/dcci.png"
            alt="DCCI Logo"
            fill
            className="object-contain"
          />
        </div>
        <div className="flex flex-col">
          <span className="font-bold text-sm md:text-base hidden sm:block">DAYAK CHAMBER OF</span>
          <span className="font-bold text-sm md:text-base hidden sm:block">COMMERCE AND INDUSTRY</span>
          <span className="font-bold text-lg sm:hidden">DCCI</span>
        </div>
      </Link>

      {/* Desktop Navigation */}
      <div className="hidden md:flex gap-6">
        {navLinks.map((link) => (
          <Link 
            key={link.name} 
            href={link.href}
            className="hover:text-gray-300 transition-colors duration-200 py-2 px-1 border-b-2 border-transparent hover:border-white"
          >
            {link.name}
          </Link>
        ))}
      </div>

      {/* Mobile menu button */}
      <button
        className="md:hidden p-2 rounded-md hover:bg-[#3d4235] transition-colors"
        onClick={() => setIsMenuOpen(!isMenuOpen)}
        aria-label="Toggle menu"
        aria-expanded={isMenuOpen}
      >
        {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Mobile Navigation */}
      {isMenuOpen && (
        <div 
          className="absolute top-full left-0 right-0 bg-[#4B5043] p-4 md:hidden shadow-lg z-50"
          onClick={() => setIsMenuOpen(false)}
        >
          <div className="flex flex-col gap-3">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className="py-3 px-4 hover:bg-[#3d4235] rounded-md transition-colors duration-200"
              >
                {link.name}
              </Link>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
}