'use client';

import { ArrowLeft, Gavel, FileCheck, AlertTriangle, Scale, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';

export default function TermsAndConditions() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-[#0C1E33] text-white selection:bg-blue-500/30">
      {/* Background Accents */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/10 blur-[120px] rounded-full"></div>
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-sky-500/10 blur-[150px] rounded-full"></div>
      </div>

      <div className="container mx-auto max-w-4xl px-6 py-20 relative z-10">
        <Button 
          variant="ghost" 
          onClick={() => router.push('/')}
          className="mb-12 text-white/60 hover:text-white hover:bg-white/5 gap-2 group p-0"
        >
          <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
          Back to DATAhive
        </Button>

        <header className="mb-16 space-y-4 text-center md:text-left">
          <div className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-400/20 px-4 py-2 rounded-full text-blue-200 font-bold text-[10px] uppercase tracking-[0.2em]">
            <Gavel className="h-3 w-3 fill-blue-400 text-blue-400" />
            Legal Agreement
          </div>
          <h1 className="text-5xl md:text-6xl font-black tracking-tighter">Terms & Conditions</h1>
          <p className="text-white/40 font-medium">Effective Date: December 25, 2025</p>
        </header>

        <div className="space-y-12 prose prose-invert prose-blue max-w-none">
          <section className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[2.5rem] p-8 md:p-12">
            <h2 className="text-2xl font-black mb-6 flex items-center gap-3">
              <FileCheck className="h-6 w-6 text-blue-400" />
              1. Acceptance of Terms
            </h2>
            <p className="text-white/60 leading-relaxed font-medium">
              By accessing and using DATAhive (the "Platform"), you agree to be bound by these Terms and Conditions. If you do not agree with any part of these terms, you are prohibited from using or accessing this site. The materials contained in this website are protected by applicable copyright and trademark law.
            </p>
          </section>

          <section className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[2.5rem] p-8 md:p-12">
            <h2 className="text-2xl font-black mb-6 flex items-center gap-3">
              <Scale className="h-6 w-6 text-blue-400" />
              2. License & Usage
            </h2>
            <div className="space-y-4 text-white/60 leading-relaxed font-medium">
              <p>Upon purchase, DATAhive grants you a non-exclusive, non-transferable lifetime license to use the provided databases for your own internal business marketing purposes. You may not:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Resell, redistribute, or sub-license the database to third parties.</li>
                <li>Use the data for any illegal activities or unsolicited spamming that violates regional laws.</li>
                <li>Attempt to decompile or reverse engineer any software contained on the Platform.</li>
              </ul>
            </div>
          </section>

          <section className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[2.5rem] p-8 md:p-12">
            <h2 className="text-2xl font-black mb-6 flex items-center gap-3">
              <AlertTriangle className="h-6 w-6 text-yellow-400" />
              3. Refund Policy (7-Day Guarantee)
            </h2>
            <p className="text-white/60 leading-relaxed font-medium">
              We offer a 7-day money-back guarantee. If you are not satisfied with the quality of the data or our tools, you may request a full refund within 7 days of purchase. Please note that once a refund is processed, your access to the database bundle and lifetime updates will be permanently revoked.
            </p>
          </section>

          <section className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[2.5rem] p-8 md:p-12">
            <h2 className="text-2xl font-black mb-6 flex items-center gap-3">
              <Shield className="h-6 w-6 text-blue-400" />
              4. Disclaimer
            </h2>
            <p className="text-white/60 leading-relaxed font-medium">
              The materials on DATAhive are provided 'as is'. DATAhive makes no warranties, expressed or implied, and hereby disclaims and negates all other warranties including, without limitation, implied warranties or conditions of merchantability, fitness for a particular purpose, or non-infringement of intellectual property or other violation of rights.
            </p>
          </section>
        </div>

        <footer className="mt-20 pt-12 border-t border-white/5 text-center">
          <p className="text-white/20 text-xs font-black uppercase tracking-widest">
            &copy; 2025 DATAhive Global. All Rights Reserved.
          </p>
        </footer>
      </div>
    </div>
  );
}

