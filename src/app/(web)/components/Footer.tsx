// src/app/components/Footer.tsx
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-[#4B5043] text-[#FDFFFC] p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="flex items-center">
            <span className="text-xl font-bold">DCCI</span>
          </div>
          
          <div className="flex flex-col md:items-end gap-2">
            <div className="text-sm">
              <p className="font-medium">Dayak Chamber of Commerce & Industry</p>
              <p className="mt-1">
                <strong>Address:</strong> Panggau Dayak Tower B, Jalan Ong Tiang Swee,
                Taman Liong Seng, 93200 Kuching, Sarawak
              </p>
              <p>
                <strong>Phone:</strong> +60 82-123456
              </p>
              <p>
                <strong>Email:</strong> dcci.secretariat@gmail.com
              </p>
            </div>
            
            {/* Smaller login button */}
            <Link
              href="/login"
              className="inline-flex items-center px-3 py-1 text-xs font-medium rounded border border-white bg-transparent text-white hover:bg-white hover:text-[#4B5043] transition-colors duration-200"
            >
              Secretary Login
            </Link>
          </div>
        </div>
        
        <div className="mt-8 pt-6 border-t border-[#FDFFFC]/20 text-center text-xs">
          <p>© {new Date().getFullYear()} Dayak Chamber of Commerce & Industry. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}