'use client';

import { ArrowLeft, Shield, Lock, Eye, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';

export default function PrivacyPolicy() {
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
            <Shield className="h-3 w-3 fill-blue-400 text-blue-400" />
            Security & Trust
          </div>
          <h1 className="text-5xl md:text-6xl font-black tracking-tighter">Privacy Policy</h1>
          <p className="text-white/40 font-medium">Last Updated: December 25, 2025</p>
        </header>

        <div className="space-y-12 prose prose-invert prose-blue max-w-none">
          <section className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[2.5rem] p-8 md:p-12">
            <h2 className="text-2xl font-black mb-6 flex items-center gap-3">
              <Eye className="h-6 w-6 text-blue-400" />
              1. Information We Collect
            </h2>
            <div className="space-y-4 text-white/60 leading-relaxed font-medium">
              <p>At DATAhive, we value your privacy. We collect information necessary to provide our services, including:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Personal identification information (Name, email address, phone number, etc.)</li>
                <li>Payment details processed securely through Razorpay</li>
                <li>Usage data and cookies to improve your experience on our platform</li>
              </ul>
            </div>
          </section>

          <section className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[2.5rem] p-8 md:p-12">
            <h2 className="text-2xl font-black mb-6 flex items-center gap-3">
              <Lock className="h-6 w-6 text-blue-400" />
              2. How We Use Your Data
            </h2>
            <div className="space-y-4 text-white/60 leading-relaxed font-medium">
              <p>Your data is used specifically for:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Processing your transaction and providing database access</li>
                <li>Sending important updates regarding your lifetime membership</li>
                <li>Customer support and improving our WhatsApp marketing tools</li>
                <li>Preventing fraudulent transactions and ensuring platform security</li>
              </ul>
            </div>
          </section>

          <section className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[2.5rem] p-8 md:p-12">
            <h2 className="text-2xl font-black mb-6 flex items-center gap-3">
              <FileText className="h-6 w-6 text-blue-400" />
              3. Data Protection
            </h2>
            <p className="text-white/60 leading-relaxed font-medium">
              We implement a variety of security measures to maintain the safety of your personal information. All payment information is transmitted via Secure Socket Layer (SSL) technology and then encrypted into our payment gateway provider's (Razorpay) database. Your private information (credit cards, socials, etc.) is never stored on our servers.
            </p>
          </section>

          <section className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[2.5rem] p-8 md:p-12">
            <h2 className="text-2xl font-black mb-6 flex items-center gap-3">
              <Shield className="h-6 w-6 text-blue-400" />
              4. Third-Party Disclosure
            </h2>
            <p className="text-white/60 leading-relaxed font-medium">
              We do not sell, trade, or otherwise transfer to outside parties your personally identifiable information. This does not include trusted third parties who assist us in operating our website, conducting our business, or servicing you, so long as those parties agree to keep this information confidential.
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

