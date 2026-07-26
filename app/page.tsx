import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight, Store } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#060908] p-6 md:p-12 lg:p-24">
      {/* Header section (optional, can be empty or have a subtle title) */}
      <div className="mb-12">
        <h1 className="text-white text-3xl font-bold tracking-tight">Rubber Estate Management System</h1>
        <p className="text-gray-400 mt-2">Select an application to continue.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        
        {/* POS Login Card */}
        <Link href="/login" className="relative group block rounded-3xl overflow-hidden aspect-square sm:aspect-[4/5] border border-white/10 shadow-2xl transition-all duration-300 hover:shadow-emerald-900/20 hover:border-emerald-500/30">
          {/* Background Image */}
          <div className="absolute inset-0 w-full h-full">
            <Image 
              src="/pos_system_bg.png" 
              alt="Rubber Estate POS" 
              fill
              className="object-cover transition-transform duration-700 group-hover:scale-110"
              priority
            />
          </div>
          
          {/* Gradients for readability */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-black/30 z-10"></div>
          
          {/* Top Left Logo Container */}
          <div className="absolute top-5 left-5 bg-white dark:bg-gray-900/95 backdrop-blur rounded-2xl p-2 w-16 h-12 flex items-center justify-center shadow-lg z-20">
            <Image 
              src="/logo.png" 
              alt="Logo" 
              width={40} 
              height={40} 
              className="object-contain"
            />
          </div>

          {/* Top Right Arrow */}
          <div className="absolute top-5 right-5 w-10 h-10 rounded-full bg-white dark:bg-gray-900/10 backdrop-blur-md flex items-center justify-center text-white opacity-70 group-hover:opacity-100 transition-all duration-300 group-hover:bg-emerald-500/80 z-20">
            <ArrowUpRight size={20} />
          </div>

          {/* Bottom Left Title */}
          <div className="absolute bottom-6 left-6 z-20">
            <h2 className="text-white font-bold text-2xl tracking-tight drop-shadow-lg">
              Rubber Estate POS
            </h2>
            <p className="text-gray-300 text-sm mt-1 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 transform translate-y-2 group-hover:translate-y-0">
              <Store size={14} />
              Open Point of Sale
            </p>
          </div>
        </Link>

        {/* Future links can be added here */}

      </div>
    </div>
  );
}

