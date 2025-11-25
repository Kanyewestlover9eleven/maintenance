// src/app/components/Footer.tsx
import Link from "next/link";
import Image from "next/image";

export default function Footer() {
  return (
    <footer className="bg-[#4B5043] text-[#FDFFFC] py-8 px-6">
      <div className="max-w-6xl mx-auto">
        {/* Main content row */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 md:gap-12">

          {/* Left: Logo + Full Name (instead of just DCCI) */}
          <div className="flex items-center gap-3">
            <div className="relative w-12 h-12 md:w-14 md:h-14">
              <Image
                src="/dcci.png"
                alt="DCCI Logo"
                fill
                className="object-contain"
              />
            </div>
            <span className="text-xl md:text-2xl font-bold leading-tight">
              Dayak Chamber of Commerce & Industry
            </span>
          </div>

          {/* Right: Contact Info + Login Button */}
          <div className="flex flex-col md:items-end gap-4 flex-1">
            {/* Contact Info */}
            <div className="text-sm space-y-1">
              <p className="font-medium">Dayak Chamber of Commerce & Industry</p>
              <p><strong>Address:</strong> 1st Floor, Dayak Chamber Tower, Jalan Ong Tiang Swee, 93200 Kuching, Sarawak</p>
              <p><strong>Phone:</strong> +60 14-808-8097</p>
              <p><strong>Line:</strong> +60 82-425-821</p>
              <p><strong>FAX:</strong> +60 82-422-806</p>
              <p><strong>Email:</strong> dcci.secretariat@gmail.com</p>
            </div>

            {/* Login Button */}
            <Link
              href="/login"
              className="inline-flex items-center px-4 py-2 text-xs md:text-sm font-medium rounded border border-white bg-transparent text-white hover:bg-white hover:text-[#4B5043] transition-colors duration-200"
            >
              Secretary Login
            </Link>
          </div>
        </div>

        {/* Divider */}
        <div className="mt-8 pt-6 border-t border-[#FDFFFC]/20"></div>

        {/* Copyright */}
        <div className="mt-4 text-center text-xs">
          <p>© {new Date().getFullYear()} Dayak Chamber of Commerce & Industry. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}