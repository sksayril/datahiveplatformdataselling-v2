'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  CheckCircle2,
  MessageSquare,
  Database,
  Bot,
  Zap,
  TrendingUp,
  Users,
  Shield,
  Phone,
  Mail,
  ArrowRight,
  Layout,
  Send,
  Search,
  Check,
  Copy,
  ExternalLink,
  Loader2,
  Lock,
  Star,
  Award,
  Globe,
  HelpCircle,
  Clock,
  Sparkles
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function Home() {
  const router = useRouter();
  const [timeLeft, setTimeLeft] = useState(9912); // 02:45:12 in seconds
  const [isPaymentSuccess, setIsPaymentSuccess] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [redirectSeconds, setRedirectSeconds] = useState(10);
  const [isCopied, setIsPaymentLinkCopied] = useState(false);
  const [showNotification, setShowNotification] = useState(false);
  const [recentBuyer, setRecentBuyer] = useState({ name: 'Rahul K.', location: 'Mumbai' });

  const buyers = [
    { name: 'Aditya S.', location: 'Mumbai' },
    { name: 'Rahul K.', location: 'Delhi' },
    { name: 'Priya G.', location: 'Bangalore' },
    { name: 'Sajed M.', location: 'Hyderabad' },
    { name: 'Amit P.', location: 'Ahmedabad' },
    { name: 'John D.', location: 'California' },
    { name: 'Sarah W.', location: 'Texas' }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      const randomBuyer = buyers[Math.floor(Math.random() * buyers.length)];
      setRecentBuyer(randomBuyer);
      setShowNotification(true);
      setTimeout(() => setShowNotification(false), 5000);
    }, 15000);
    return () => clearInterval(interval);
  }, []);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: ''
  });

  const [checkoutData, setCheckoutData] = useState({
    name: '',
    email: '',
    phone: ''
  });

  const dbLink = "https://docs.google.com/document/d/1s15h6tpY-f05YSXUxzUw_q0vU-YdgJliys16sZ5b1jQ/edit?usp=sharing";

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isPaymentSuccess && redirectSeconds > 0) {
      timer = setInterval(() => {
        setRedirectSeconds((prev) => prev - 1);
      }, 1000);
    } else if (isPaymentSuccess && redirectSeconds === 0) {
      window.open(dbLink, '_blank');
    }
    return () => clearInterval(timer);
  }, [isPaymentSuccess, redirectSeconds]);

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(dbLink);
      setIsPaymentLinkCopied(true);
      setTimeout(() => setIsPaymentLinkCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy!', err);
    }
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const loadRazorpay = () => {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    
    const res = await loadRazorpay();

    if (!res) {
      alert('Razorpay SDK failed to load. Are you online?');
      setIsProcessing(false);
      return;
    }

    try {
      const orderRes = await fetch('/api/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: 239 }),
      });

      const orderData = await orderRes.json();

      if (!orderRes.ok) {
        alert('Failed to create order. Please try again.');
        setIsProcessing(false);
        return;
      }

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || 'rzp_live_Rvw8mpPOqgAxFb',
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'DATAhive',
        description: 'Global Data & Marketing Bundle',
        image: '/logo.png',
        order_id: orderData.id,
        handler: async function (response: any) {
          setIsProcessing(true);
          try {
            const verifyRes = await fetch('/api/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                userData: {
                  ...checkoutData,
                  amount: 239,
                },
              }),
            });

            const verifyData = await verifyRes.json();

            if (verifyData.success) {
              setIsPaymentSuccess(true);
              setIsCheckoutOpen(false);
            } else {
              alert('Payment verification failed. Please contact support.');
            }
          } catch (err) {
            console.error(err);
            alert('Verification error. Please check your connection.');
          } finally {
            setIsProcessing(false);
          }
        },
        modal: {
          ondismiss: function() {
            setIsProcessing(false);
          },
          escape: false,
          backdropclose: false
        },
        prefill: {
          name: checkoutData.name,
          email: checkoutData.email,
          contact: checkoutData.phone,
        },
        theme: {
          color: '#2563eb',
        },
      };

      const paymentObject = new (window as any).Razorpay(options);
      
      paymentObject.on('payment.failed', function (response: any) {
        setIsProcessing(false);
        console.error('Payment failed:', response.error);
      });

      paymentObject.open();
    } catch (error) {
      console.error(error);
      alert('Something went wrong. Please try again.');
      setIsProcessing(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Form submitted:', formData);
    alert('Thank you for your interest! Our data specialist will contact you within 24 hours.');
    setFormData({ name: '', email: '', phone: '', message: '' });
  };

  return (
    <div className="min-h-screen bg-[#0C1E33] relative overflow-hidden">
      {/* JSON-LD Structured Data for SEO */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org/",
            "@type": "Product",
            "name": "DATAhive Global Data & Marketing Bundle",
            "image": "https://datahive.co.in/logo.png",
            "description": "Access 132 Crore Pan India Database and 3 Billion USA B2B Verified Leads with AI WhatsApp Marketing tools.",
            "brand": {
              "@type": "Brand",
              "name": "DATAhive"
            },
            "offers": {
              "@type": "Offer",
              "url": "https://datahive.co.in",
              "priceCurrency": "INR",
              "price": "239",
              "priceValidUntil": "2026-12-31",
              "availability": "https://schema.org/InStock",
              "itemCondition": "https://schema.org/NewCondition"
            },
            "aggregateRating": {
              "@type": "AggregateRating",
              "ratingValue": "4.9",
              "bestRating": "5",
              "worstRating": "1",
              "ratingCount": "10450"
            }
          })
        }}
      />
      <style jsx global>{`
        @keyframes snowfall {
          0% { transform: translateY(-10vh) translateX(0); }
          100% { transform: translateY(110vh) translateX(20px); }
        }
        .snowflake {
          position: fixed;
          top: -10px;
          color: white;
          font-size: 1.2em;
          pointer-events: none;
          z-index: 100;
          animation: snowfall linear infinite;
          filter: blur(1px);
        }
        .glass-winter {
          background: rgba(12, 30, 51, 0.95);
          backdrop-filter: blur(20px);
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        }
        .offer-bar-winter {
          background: linear-gradient(90deg, #00BFFF, #00D2FF, #00BFFF);
          background-size: 200% auto;
          animation: shine 4s linear infinite;
          backdrop-filter: blur(10px);
        }
        @keyframes shine {
          to { background-position: 200% center; }
        }
        .icy-button {
          background: white;
          color: #00BFFF;
          box-shadow: 0 0 20px rgba(0, 191, 255, 0.3), inset 0 0 10px rgba(0, 191, 255, 0.1);
          border: 1px solid rgba(255, 255, 255, 0.5);
          transition: all 0.3s ease;
        }
        .icy-button:hover {
          background: #f0faff;
          box-shadow: 0 0 30px rgba(0, 191, 255, 0.5);
          transform: translateY(-2px) scale(1.02);
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.05);
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.2);
          border-radius: 10px;
        }
      `}</style>
      
      {/* Dynamic Snowfall */}
      <div className="fixed inset-0 pointer-events-none z-[100] overflow-hidden">
        {[...Array(30)].map((_, i) => (
          <div 
            key={i} 
            className="snowflake" 
            style={{
              left: `${Math.random() * 100}vw`,
              animationDuration: `${Math.random() * 8 + 7}s`,
              animationDelay: `${Math.random() * 5}s`,
              opacity: Math.random() * 0.7 + 0.3,
              fontSize: `${Math.random() * 15 + 10}px`
            }}
          >
            ❄
          </div>
        ))}
      </div>

      {/* Fixed Navigation & Offer Section */}
      <div className="fixed top-0 left-0 w-full z-[100] shadow-2xl">
        <header className="glass-winter">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
            <div className="flex items-center gap-3 group cursor-pointer relative">
              {/* Logo Winter Hat */}
              <div className="absolute -top-5 -left-3 -rotate-12 z-20 transition-transform group-hover:-rotate-6">
                <svg width="32" height="32" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 34C12 34 14 22 24 22C34 22 36 34 36 34V38H12V34Z" fill="#FF4D4D"/>
                  <path d="M24 22C24 22 20 10 24 6C28 10 24 22 24 22Z" fill="#FF4D4D"/>
                  <circle cx="24" cy="5" r="4" fill="white" className="animate-pulse"/>
                  <rect x="8" y="36" width="32" height="8" rx="4" fill="white" stroke="#E2E8F0" strokeWidth="1"/>
                </svg>
              </div>
              <div className="bg-gradient-to-br from-blue-400 to-blue-600 p-2 rounded-2xl shadow-xl shadow-blue-500/20 group-hover:scale-105 transition-transform border border-white/20">
                <img src="/logo.png" alt="DATAhive Logo" className="h-8 w-8 object-contain" />
              </div>
              <span className="text-2xl font-black text-white tracking-tighter">DATAhive<span className="text-blue-400">.</span></span>
            </div>
            <nav className="hidden md:flex gap-8">
              <a href="#features" className="text-xs font-black text-white/60 hover:text-white transition-colors uppercase tracking-[0.2em]">Features</a>
              <a href="#demo" className="text-xs font-black text-white/60 hover:text-white transition-colors uppercase tracking-[0.2em]">Demo</a>
              <a href="#pricing" className="text-xs font-black text-white/60 hover:text-white transition-colors uppercase tracking-[0.2em]">Pricing</a>
            </nav>
            <div className="flex items-center gap-4">
              {/* <Button 
                variant="ghost"
                className="hidden lg:flex text-xs font-black text-white/60 hover:text-white hover:bg-white/5 uppercase tracking-widest"
                onClick={() => router.push('/superadmin/login')}
              >
                Admin
              </Button> */}
              <Button 
                onClick={() => setIsCheckoutOpen(true)}
                className="icy-button font-black rounded-xl px-8 h-12 uppercase text-xs tracking-widest transition-all"
              >
                Claim Offer
              </Button>
            </div>
          </div>
        </header>

        <div className="offer-bar-winter text-white py-2 px-4 overflow-hidden border-b border-white/10 shadow-lg">
          <div className="container mx-auto flex flex-wrap justify-center items-center gap-x-8 gap-y-1 text-sm font-medium">
          <div className="flex items-center gap-2">
              <Badge variant="secondary" className="bg-red-600 hover:bg-red-700 text-white border-none animate-pulse px-3 py-0.5 shadow-lg shadow-red-500/20">
                85% OFF
              </Badge>
              <span className="font-black text-[10px] md:text-xs uppercase tracking-[0.2em] drop-shadow-md">Winter Flash Sale: Save ₹1,327 Instantly!</span>
            </div>
            <div className="flex items-center gap-2 text-white">
              <Zap className="h-4 w-4 fill-current text-yellow-300 animate-bounce" />
              <span className="font-black text-[10px] md:text-xs uppercase tracking-widest">Limited Bundle Expires in: <span className="font-mono text-white underline underline-offset-4 decoration-2 decoration-white/30">{formatTime(timeLeft)}</span></span>
            </div>
          </div>
        </div>
      </div>

      <div className="pt-[130px]"> {/* Adjusted spacer */}
        <section className="py-24 px-4 relative overflow-hidden">
          {/* Winter/Deep Skyblue Accents */}
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/20 blur-[120px] rounded-full"></div>
          <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-sky-500/20 blur-[150px] rounded-full"></div>
          
        <div className="container mx-auto max-w-6xl relative">
            <div className="text-center mb-16 space-y-8">
              <div className="inline-flex items-center gap-2 bg-blue-500/20 border border-blue-400/30 px-4 py-2 rounded-full text-blue-200 font-bold text-[10px] uppercase tracking-[0.3em] animate-in slide-in-from-top duration-700 backdrop-blur-md">
                <span className="flex h-2 w-2 rounded-full bg-blue-400 animate-pulse shadow-[0_0_10px_#60A5FA]"></span>
                Verified Global Database Provider
              </div>
              <h1 className="text-6xl md:text-8xl font-black text-white mb-6 leading-[1.1] tracking-tighter drop-shadow-2xl">
                Scale Your Sales with<br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-300 via-sky-200 to-white animate-pulse">4 Billion+ Verified Leads</span>
            </h1>
              <p className="text-xl text-blue-100/70 mb-10 max-w-2xl mx-auto leading-relaxed font-medium">
                Join 10,000+ businesses using our 132Cr India & 3B USA data bundle to automate their marketing and explode their revenue.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
                <div className="relative group">
                  {/* Button Winter Hat */}
                  <div className="absolute -top-6 -left-4 -rotate-12 z-20 group-hover:scale-110 transition-transform drop-shadow-xl">
                    <svg width="36" height="36" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M12 34C12 34 14 22 24 22C34 22 36 34 36 34V38H12V34Z" fill="#FF4D4D"/>
                      <path d="M24 22C24 22 20 10 24 6C28 10 24 22 24 22Z" fill="#FF4D4D"/>
                      <circle cx="24" cy="5" r="4" fill="white"/>
                      <rect x="8" y="36" width="32" height="8" rx="4" fill="white" stroke="#E2E8F0" strokeWidth="1"/>
                    </svg>
          </div>
                  <Button 
                    onClick={() => setIsCheckoutOpen(true)}
                    className="icy-button font-black py-9 px-12 rounded-3xl text-2xl shadow-2xl transition-all w-full sm:w-auto flex gap-3 uppercase tracking-wider"
                  >
                    GET INSTANT ACCESS NOW
                    <ArrowRight className="h-7 w-7" />
                  </Button>
                  <div className="mt-4 flex items-center justify-center sm:justify-start gap-2 text-[10px] font-black uppercase text-blue-400 tracking-widest px-2">
                    <Award className="h-3.5 w-3.5" /> 7-Day Money Back Guarantee
                  </div>
                </div>
              <div className="flex items-center gap-3 text-blue-200/40">
                <div className="flex -space-x-2">
                  {[1,2,3,4].map(i => (
                    <div key={i} className="h-10 w-10 rounded-full border-2 border-[#0C1E33] bg-white/10 flex items-center justify-center text-[10px] font-black text-white/50 backdrop-blur-sm">
                      U{i}
                  </div>
                  ))}
                </div>
                <span className="text-xs font-black uppercase tracking-widest">Join 10k+ Happy Users</span>
              </div>
            </div>
          </div>

          <div className="relative max-w-5xl mx-auto">
            <div className="absolute -inset-1 bg-gradient-to-r from-blue-400 to-sky-400 rounded-[3rem] blur opacity-10"></div>
            <div className="relative bg-white/5 backdrop-blur-2xl rounded-[2.5rem] shadow-2xl p-8 md:p-12 border border-white/10 overflow-hidden">
              <div className="grid md:grid-cols-2 gap-12 items-center">
                <div className="space-y-8">
                  <div>
                    <div className="inline-block bg-gradient-to-r from-red-500 to-rose-500 text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] mb-4 shadow-xl shadow-red-500/20 animate-bounce">
                      Limited Winter Bundle
                    </div>
                    <div className="flex items-baseline gap-4 mb-2">
                      <span className="text-7xl font-black text-white tracking-tighter">₹239</span>
                      <span className="text-3xl text-white/20 line-through font-bold tracking-tight">₹1,566</span>
                      <Badge className="bg-blue-400 text-white border-none py-1.5 px-4 font-black text-xs">85% OFF</Badge>
                    </div>
                    <p className="text-blue-100/40 text-sm font-bold flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-blue-400" /> 
                      One-time payment • Lifetime updates • Instant Access
                    </p>
                  </div>

                  <div className="space-y-4">
                    {[
                      "Pan India 132 Crore Records",
                      "3 Billion USA B2B Database",
                      "Optimized B2B & B2C High-Intent Leads",
                      "AI WhatsApp Marketing Automation Tools",
                      "24/7 Premium Support & Documentation"
                    ].map((item, idx) => (
                      <div key={idx} className="flex items-center gap-3 text-white/80 group cursor-default">
                        <div className="h-7 w-7 rounded-xl bg-white/5 flex items-center justify-center group-hover:bg-blue-500 transition-all border border-white/10">
                          <Check className="h-4 w-4 text-blue-400 group-hover:text-white" />
                  </div>
                        <span className="font-bold text-sm tracking-tight">{item}</span>
                  </div>
                    ))}
                  </div>
                </div>

                <div className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-[2rem] p-8 text-white relative overflow-hidden group border border-white/10 shadow-2xl shadow-blue-900/40">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 blur-3xl rounded-full -mr-16 -mt-16"></div>
                  <h3 className="text-2xl font-black mb-6 tracking-tight">Winter Purchase Summary</h3>
                  <div className="space-y-5">
                    <div className="flex justify-between items-center text-white/50 text-sm font-bold">
                      <span>Regular Total</span>
                      <span className="line-through">₹1,566</span>
                    </div>
                    <div className="flex justify-between items-center text-blue-200 text-sm font-bold">
                      <span>Exclusive Discount</span>
                      <span>- ₹1,327 (85%)</span>
                    </div>
                    <div className="h-px bg-white/10 w-full my-2"></div>
                    <div className="flex justify-between items-end">
                      <div>
                        <p className="text-[10px] text-white/50 font-black uppercase tracking-widest mb-1">Final Investment</p>
                        <p className="text-5xl font-black tracking-tight">₹239</p>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] text-blue-200 font-bold uppercase tracking-widest mb-1">Time Left</p>
                        <p className="text-2xl font-mono font-bold text-white animate-pulse">{formatTime(timeLeft)}</p>
              </div>
                  </div>
                    <Button 
                      onClick={() => setIsCheckoutOpen(true)}
                      className="w-full mt-4 bg-white text-blue-900 hover:bg-blue-50 font-black py-8 text-xl rounded-2xl transition-all shadow-2xl active:scale-[0.98] border-none"
                    >
                      SECURE MY BUNDLE NOW
                    </Button>
                    <div className="flex flex-col gap-3 mt-4">
                      <div className="flex items-center justify-center gap-2 text-[10px] text-white/30 font-black uppercase tracking-widest">
                        <Shield className="h-3 w-3" /> Secure 256-bit Winter Encrypted
                      </div>
                      <div className="flex items-center justify-center gap-2 bg-white/5 border border-white/10 py-2.5 px-4 rounded-xl backdrop-blur-md">
                        <Award className="h-4 w-4 text-yellow-400" />
                        <span className="text-[10px] font-black text-white uppercase tracking-[0.1em]">7-Day No-Questions-Asked Money Back Guarantee</span>
                      </div>
                  </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="py-24 px-4 relative">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16 space-y-4">
            <h2 className="text-5xl font-black text-white tracking-tighter">Icy-Fast Growth Features</h2>
            <p className="text-xl text-blue-100/40 max-w-2xl mx-auto font-medium">
              Everything you need to scale your business with data-driven marketing in the winter season.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="bg-white/5 border-white/10 hover:bg-white/10 transition-all hover:shadow-2xl hover:shadow-blue-500/10 backdrop-blur-sm group rounded-[2rem] border-2">
              <CardHeader>
                <div className="h-14 w-14 bg-blue-500/20 rounded-2xl flex items-center justify-center mb-4 border border-blue-400/20 group-hover:scale-110 transition-transform">
                  <Database className="h-7 w-7 text-blue-400" />
                </div>
                <CardTitle className="text-white text-xl font-black">Global Databases</CardTitle>
                <CardDescription className="text-blue-100/40 font-bold">
                  Access 132Cr+ India & 3B+ USA verified contact information
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3 text-sm text-white/60">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-blue-400 mt-0.5 flex-shrink-0" />
                    <span className="font-bold">Pan India 132 Crore Records</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-blue-400 mt-0.5 flex-shrink-0" />
                    <span className="font-bold">3 Billion USA Database</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-blue-400 mt-0.5 flex-shrink-0" />
                    <span className="font-bold">Optimized B2B & B2C Leads</span>
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="bg-white/5 border-white/10 hover:bg-white/10 transition-all hover:shadow-2xl hover:shadow-green-500/10 backdrop-blur-sm group rounded-[2rem] border-2">
              <CardHeader>
                <div className="h-14 w-14 bg-green-500/20 rounded-2xl flex items-center justify-center mb-4 border border-green-400/20 group-hover:scale-110 transition-transform">
                  <MessageSquare className="h-7 w-7 text-green-400" />
                </div>
                <CardTitle className="text-white text-xl font-black">WhatsApp Marketing</CardTitle>
                <CardDescription className="text-blue-100/40 font-bold">
                  Professional WhatsApp marketing tools for bulk messaging
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3 text-sm text-white/60">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-400 mt-0.5 flex-shrink-0" />
                    <span className="font-bold">Bulk message sending</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-400 mt-0.5 flex-shrink-0" />
                    <span className="font-bold">Media & document support</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-400 mt-0.5 flex-shrink-0" />
                    <span className="font-bold">Campaign scheduling</span>
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="bg-white/5 border-white/10 hover:bg-white/10 transition-all hover:shadow-2xl hover:shadow-orange-500/10 backdrop-blur-sm group rounded-[2rem] border-2">
              <CardHeader>
                <div className="h-14 w-14 bg-orange-500/20 rounded-2xl flex items-center justify-center mb-4 border border-orange-400/20 group-hover:scale-110 transition-transform">
                  <Bot className="h-7 w-7 text-orange-400" />
                </div>
                <CardTitle className="text-white text-xl font-black">AI Chat Bot</CardTitle>
                <CardDescription className="text-blue-100/40 font-bold">
                  Intelligent automated reply system powered by AI
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3 text-sm text-white/60">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-orange-400 mt-0.5 flex-shrink-0" />
                    <span className="font-bold">24/7 automated responses</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-orange-400 mt-0.5 flex-shrink-0" />
                    <span className="font-bold">Smart conversation flow</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-orange-400 mt-0.5 flex-shrink-0" />
                    <span className="font-bold">Custom reply templates</span>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <section id="demo" className="py-24 px-4 bg-white/5 backdrop-blur-3xl border-y border-white/5">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16 space-y-4">
            <h2 className="text-5xl font-black text-white tracking-tighter">Experience Winter Data Quality</h2>
            <p className="text-xl text-blue-100/40 max-w-2xl mx-auto font-medium">
              We don't just sell data; we provide business opportunities. Explore our verified samples.
            </p>
          </div>

          <Tabs defaultValue="database" className="w-full">
            <TabsList className="grid w-full max-w-lg mx-auto grid-cols-2 mb-12 p-1.5 bg-white/5 rounded-2xl h-16 border border-white/10 backdrop-blur-sm">
              <TabsTrigger value="database" className="text-base font-black rounded-xl data-[state=active]:bg-white data-[state=active]:text-blue-900 text-white/60 transition-all uppercase tracking-widest">Verified Samples</TabsTrigger>
              <TabsTrigger value="whatsapp" className="text-base font-black rounded-xl data-[state=active]:bg-white data-[state=active]:text-blue-900 text-white/60 transition-all uppercase tracking-widest">Marketing Suite</TabsTrigger>
            </TabsList>
            
            <TabsContent value="database" className="space-y-8 animate-in fade-in zoom-in duration-500">
              <div className="bg-white/5 backdrop-blur-2xl rounded-[2.5rem] border border-white/10 shadow-2xl overflow-hidden">
                <div className="bg-slate-900/50 p-6 md:p-8 border-b border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
                  <div className="flex items-center gap-4">
                    <div className="bg-blue-600 p-3 rounded-2xl shadow-lg shadow-blue-600/20">
                      <Search className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-black text-white tracking-tight">Winter Data Explorer</h3>
                      <p className="text-blue-100/40 text-[10px] font-black uppercase tracking-widest">Search 4 Billion+ Frozen Records</p>
                    </div>
                  </div>
                  <div className="flex w-full md:w-auto gap-3">
                    <div className="relative flex-1 md:w-72">
                      <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-white/20" />
                      <Input 
                        placeholder="Search leads..." 
                        className="bg-white/5 border-white/10 text-white pl-12 h-12 rounded-xl focus:ring-blue-500 placeholder:text-white/20"
                        disabled
                      />
                    </div>
                  </div>
                </div>

                <div className="p-4 md:p-8">
                  <div className="grid lg:grid-cols-2 gap-8">
                    {/* India Panel */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between px-2">
                        <div className="flex items-center gap-2">
                          <span className="flex h-2 w-2 rounded-full bg-blue-400 animate-pulse"></span>
                          <span className="text-xs font-black text-white uppercase tracking-[0.2em]">India (132Cr+)</span>
                        </div>
                        <Badge className="bg-blue-500/10 text-blue-400 border-blue-400/20 font-black text-[10px]">98.5% ACCURACY</Badge>
                      </div>
                      <div className="border border-white/5 bg-white/[0.02] rounded-2xl overflow-hidden">
                        <Table>
                          <TableHeader className="bg-white/[0.03]">
                            <TableRow className="border-white/5">
                              <TableHead className="font-black text-white/40 text-[10px] uppercase tracking-widest">Business</TableHead>
                              <TableHead className="font-black text-white/40 text-[10px] uppercase tracking-widest">Decision Maker</TableHead>
                              <TableHead className="font-black text-white/40 text-[10px] uppercase tracking-widest text-center">Status</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {[
                              { biz: 'TechCorp Solutions', p: 'Vivek Sharma', s: 'Verified' },
                              { biz: 'Global Logistics', p: 'Suresh Iyer', s: 'Verified' },
                              { biz: 'Skyline Real Estate', p: 'Meera Kapoor', s: 'Active' },
                            ].map((row, i) => (
                              <TableRow key={i} className="border-white/5 hover:bg-white/[0.03]">
                                <TableCell className="py-4">
                                  <div className="font-bold text-white text-sm">{row.biz}</div>
                                  <div className="text-[10px] text-white/20 font-black uppercase tracking-tighter">Manufacturing</div>
                                </TableCell>
                                <TableCell className="text-sm text-white/60 font-medium">{row.p}</TableCell>
                                <TableCell className="text-center">
                                  <div className="inline-flex items-center gap-1.5 bg-blue-500/10 text-blue-400 px-3 py-1 rounded-full text-[9px] font-black border border-blue-400/20 mx-auto">
                                    <Check className="h-3 w-3" /> {row.s}
                                  </div>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    </div>

                    {/* USA Panel */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between px-2">
                        <div className="flex items-center gap-2">
                          <span className="flex h-2 w-2 rounded-full bg-sky-400 animate-pulse"></span>
                          <span className="text-xs font-black text-white uppercase tracking-[0.2em]">USA Leads (3B+)</span>
                        </div>
                        <Badge className="bg-sky-500/10 text-sky-400 border-sky-400/20 font-black text-[10px]">PREMIUM B2B</Badge>
                      </div>
                      <div className="border border-white/5 bg-white/[0.02] rounded-2xl overflow-hidden">
                        <Table>
                          <TableHeader className="bg-white/[0.03]">
                            <TableRow className="border-white/5">
                              <TableHead className="font-black text-white/40 text-[10px] uppercase tracking-widest">Company</TableHead>
                              <TableHead className="font-black text-white/40 text-[10px] uppercase tracking-widest">Email</TableHead>
                              <TableHead className="font-black text-white/40 text-[10px] uppercase tracking-widest">Location</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {[
                              { biz: 'Apex Cloud', e: 'j.thompson@apex.com', l: 'San Francisco, CA' },
                              { biz: 'Blue Ridge', e: 'marketing@brd.io', l: 'Austin, TX' },
                              { biz: 'Nexus Bio', e: 'sarah.l@nexus.co', l: 'Boston, MA' },
                            ].map((row, i) => (
                              <TableRow key={i} className="border-white/5 hover:bg-white/[0.03]">
                                <TableCell className="py-4">
                                  <div className="font-bold text-white text-sm">{row.biz}</div>
                                  <div className="text-[10px] text-white/20 font-black uppercase tracking-tighter">Software/IT</div>
                                </TableCell>
                                <TableCell className="text-xs text-blue-400 font-mono font-black">{row.e}</TableCell>
                                <TableCell className="text-xs text-white/60 font-medium">
                                  <div className="flex items-center gap-1.5">
                                    <Globe className="h-3 w-3 text-white/20" /> {row.l}
                                  </div>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-8 flex flex-col md:flex-row items-center justify-center gap-6 py-6 border-t border-white/5">
                    <p className="text-white/30 text-xs font-black uppercase tracking-widest">Ready to unfreeze these leads?</p>
                    <Button 
                      onClick={() => setIsCheckoutOpen(true)}
                      className="bg-white text-blue-900 hover:bg-blue-50 font-black px-10 h-14 rounded-2xl flex gap-3 shadow-2xl transition-all hover:scale-105 border-none"
                    >
                      DOWNLOAD FULL BUNDLE <ArrowRight className="h-5 w-5" />
                    </Button>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="whatsapp" className="space-y-8 animate-in fade-in zoom-in duration-500">
              <div className="bg-white/5 backdrop-blur-2xl rounded-[2.5rem] border border-white/10 shadow-2xl overflow-hidden">
                <div className="grid lg:grid-cols-12">
                  <div className="lg:col-span-4 bg-white/5 p-8 border-r border-white/5">
                    <h3 className="text-xl font-black text-white mb-6 flex items-center gap-2">
                      <Zap className="h-5 w-5 text-blue-400 fill-current" />
                      Winter Dashboard
                    </h3>
                    <div className="space-y-4">
                      <div className="bg-white/5 p-4 rounded-2xl border border-white/5 space-y-3">
                        <label className="text-[10px] font-black text-white/40 uppercase tracking-widest">Select Audience</label>
                        <div className="flex items-center justify-between p-2 bg-white/5 rounded-lg border border-white/5">
                          <span className="text-sm font-bold text-white/80">India Tech Founders</span>
                          <CheckCircle2 className="h-4 w-4 text-blue-400" />
                        </div>
                      </div>
                      <div className="bg-white/5 p-4 rounded-2xl border border-white/5 space-y-3">
                        <label className="text-[10px] font-black text-white/40 uppercase tracking-widest">Campaign Stats</label>
                        <div className="grid grid-cols-2 gap-2">
                          <div className="bg-blue-500/10 p-2 rounded-lg text-center border border-blue-500/20">
                            <div className="text-lg font-black text-blue-400">92%</div>
                            <div className="text-[8px] font-black text-blue-400/60 uppercase">Read Rate</div>
                          </div>
                          <div className="bg-sky-500/10 p-2 rounded-lg text-center border border-sky-500/20">
                            <div className="text-lg font-black text-sky-400">45%</div>
                            <div className="text-[8px] font-black text-sky-400/60 uppercase">Reply Rate</div>
                          </div>
                        </div>
                      </div>
                      <Button 
                        onClick={() => setIsCheckoutOpen(true)}
                        className="w-full bg-blue-600 hover:bg-blue-700 h-14 rounded-2xl font-black text-lg shadow-xl shadow-blue-600/20 group border-none"
                      >
                        RUN CAMPAIGN 
                        <Send className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                      </Button>
                    </div>
                  </div>

                  <div className="lg:col-span-8 p-8 md:p-12 bg-white/[0.02] flex flex-col items-center justify-center relative overflow-hidden">
                    <div className="absolute inset-0 bg-blue-400/5 -skew-y-6 translate-y-24"></div>
                    <div className="relative w-full max-w-[400px]">
                      <div className="bg-slate-950 rounded-[3rem] p-4 shadow-2xl border-[12px] border-slate-900 relative z-10">
                        <div className="bg-slate-900 rounded-t-[1.8rem] p-4 flex justify-between items-center border-b border-white/5">
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 bg-white rounded-full p-1 flex items-center justify-center shadow-inner">
                              <img src="/logo.png" alt="DH" className="h-6 w-6 object-contain" />
                            </div>
                            <div>
                              <p className="text-sm font-black text-white leading-none">DATAhive Winter</p>
                              <p className="text-[10px] text-blue-400 font-bold leading-none mt-1.5 flex items-center gap-1">
                                <span className="h-1.5 w-1.5 rounded-full bg-blue-500 animate-pulse"></span> Online
                              </p>
                            </div>
                          </div>
                          <Phone className="h-5 w-5 text-white/20" />
                        </div>
                        <div className="h-[400px] bg-slate-950 p-4 space-y-4 overflow-y-auto custom-scrollbar">
                          <div className="bg-slate-800 text-white p-3.5 rounded-2xl rounded-tl-none max-w-[85%] text-[11px] font-medium shadow-lg border border-white/5">
                            Hi Vivek! 👋 I saw you're expanding TechCorp. We have a list of 5,000 potential B2B clients in your region. Interested?
                          </div>
                          <div className="bg-blue-600 text-white p-3.5 rounded-2xl rounded-tr-none ml-auto max-w-[85%] text-[11px] font-black shadow-lg shadow-blue-600/20 animate-in slide-in-from-right duration-500">
                            Definitely! Show me the details.
                          </div>
                          <div className="bg-slate-800 text-white p-3.5 rounded-2xl rounded-tl-none max-w-[85%] text-[11px] font-medium shadow-lg border border-white/5">
                            Great! Our AI bot has already pre-verified these leads for you. 🚀
                            <div className="mt-3 bg-slate-950/50 p-2 rounded-xl border border-white/5 space-y-2">
                              <div className="flex justify-between text-[10px] font-black uppercase text-blue-400">
                                <span>Found: 5,240 Leads</span>
                                <span>99% Score</span>
                              </div>
                              <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                                <div className="h-full bg-blue-500 w-[95%]"></div>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="mt-2 bg-slate-900 rounded-b-[1.8rem] p-3 flex gap-3">
                          <div className="flex-1 bg-slate-950 rounded-2xl h-11 px-5 flex items-center text-[10px] text-white/20 font-black">
                            Ask anything...
                          </div>
                          <div className="h-11 w-11 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-600/20">
                            <Send className="h-5 w-5 text-white" />
                          </div>
                        </div>
                      </div>
                      <div className="absolute -top-10 -right-10 bg-white p-4 rounded-2xl shadow-2xl border border-slate-100 z-20 hidden md:block animate-bounce duration-[2000ms]">
                        <div className="flex items-center gap-3 text-slate-900">
                          <div className="bg-blue-100 p-2 rounded-xl">
                            <TrendingUp className="h-4 w-4 text-blue-600" />
                          </div>
                          <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">ROI Tracking</p>
                            <p className="text-sm font-black">+450% Growth</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </section>

      <section className="py-20 px-4 bg-slate-950 text-white relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-5"></div>
        <div className="container mx-auto max-w-4xl text-center relative z-10">
          <div className="bg-blue-500/10 w-24 h-24 rounded-3xl flex items-center justify-center mx-auto mb-8 backdrop-blur-sm border border-blue-400/20 shadow-2xl shadow-blue-500/10">
            <Users className="h-12 w-12 text-blue-400" />
          </div>
          <h2 className="text-5xl font-black mb-6 tracking-tighter">Powering 10,000+ Frozen Brands</h2>
          <p className="text-xl text-white/40 mb-12 max-w-2xl mx-auto font-medium">
            From early-stage startups to established enterprises, we provide the data backbone for businesses scaling their reach globally.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-8 mt-12">
            <div className="p-8 rounded-[2rem] bg-white/5 border border-white/5 backdrop-blur-sm group hover:bg-white/10 transition-all">
              <div className="text-6xl font-black mb-2 text-blue-400 tracking-tighter group-hover:scale-110 transition-transform">4B+</div>
              <div className="text-white/20 font-black uppercase text-[10px] tracking-widest">Global Records</div>
            </div>
            <div className="p-8 rounded-[2rem] bg-white/5 border border-white/10 backdrop-blur-sm group hover:bg-white/10 transition-all">
              <div className="text-6xl font-black mb-2 text-sky-400 tracking-tighter group-hover:scale-110 transition-transform">10K+</div>
              <div className="text-white/20 font-black uppercase text-[10px] tracking-widest">Active Users</div>
            </div>
            <div className="p-8 rounded-[2rem] bg-white/5 border border-white/5 backdrop-blur-sm col-span-2 md:col-span-1 group hover:bg-white/10 transition-all">
              <div className="text-6xl font-black mb-2 text-white tracking-tighter group-hover:scale-110 transition-transform">99.9%</div>
              <div className="text-white/20 font-black uppercase text-[10px] tracking-widest">Success Rate</div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-24 px-4 bg-white/[0.02] relative overflow-hidden">
        <div className="container mx-auto max-w-6xl relative">
          <div className="text-center mb-16 space-y-4">
            <div className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-400/20 px-4 py-2 rounded-full text-blue-200 font-bold text-[10px] uppercase tracking-[0.2em]">
              <Star className="h-3 w-3 fill-blue-400 text-blue-400" />
              Verified Client Success Stories
            </div>
            <h2 className="text-5xl font-black text-white tracking-tighter">Trusted by Industry Leaders</h2>
            <p className="text-xl text-white/40 max-w-2xl mx-auto font-medium">
              Don't just take our word for it. Hear from the businesses that scaled their revenue by 300% using DATAhive.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                name: "Ananya Deshmukh",
                role: "Director of Marketing",
                company: "Nexus Retail Group",
                content: "DATAhive transformed our outreach. We were struggling with low-quality leads until we accessed their Pan-India database. Our conversion rate jumped by 40% in just two weeks.",
                stars: 5,
                city: "Pune"
              },
              {
                name: "Michael R. Henderson",
                role: "VP of Sales",
                company: "BlueChip Tech US",
                content: "The USA B2B leads are exceptionally accurate. We've used several providers, but DATAhive's optimized data quality is unmatched. It's now a core part of our global strategy.",
                stars: 5,
                city: "Chicago"
              },
              {
                name: "Sajid Ibrahim",
                role: "Founder & CEO",
                company: "Zest Digital Agency",
                content: "The WhatsApp automation tools combined with the verified database is a game changer. We've automated 80% of our top-of-funnel marketing. Worth every rupee!",
                stars: 5,
                city: "Hyderabad"
              },
              {
                name: "Priyanka Nair",
                role: "E-commerce Manager",
                company: "Vogue India",
                content: "Accessing 132 Crore records seemed daunting, but the way DATAhive categorizes their data made it easy to find our exact target audience. Highly recommended for scaling brands.",
                stars: 5,
                city: "Mumbai"
              },
              {
                name: "Robert D. Wilson",
                role: "Head of Operations",
                company: "Wilson & Associates",
                content: "Transparent pricing and instant access. The winter bundle is a steal. We unfreezed the data and were running our first campaign within an hour. Excellent support!",
                stars: 5,
                city: "New York"
              },
              {
                name: "Vikram Malhotra",
                role: "B2B Lead Specialist",
                company: "Stellar Solutions",
                content: "I've been in the industry for 10 years, and I've never seen a more comprehensive database bundle. The accuracy of the contact persons' details is simply phenomenal.",
                stars: 5,
                city: "Delhi"
              }
            ].map((review, i) => (
              <Card key={i} className="bg-white/[0.03] backdrop-blur-xl border-white/10 p-8 rounded-[2.5rem] hover:bg-white/[0.06] transition-all group border-2">
                <CardContent className="p-0 space-y-6">
                  <div className="flex gap-1">
                    {[...Array(review.stars)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                  <p className="text-white/80 font-medium leading-relaxed italic">
                    "{review.content}"
                  </p>
                  <div className="pt-6 border-t border-white/5 flex items-center gap-4">
                    <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-blue-500 to-sky-600 flex items-center justify-center text-white font-black text-lg shadow-lg">
                      {review.name.charAt(0)}
                    </div>
                    <div>
                      <h4 className="text-white font-black text-sm">{review.name}</h4>
                      <p className="text-white/30 text-[10px] font-bold uppercase tracking-widest">
                        {review.role} • {review.company}
                      </p>
                    </div>
                  </div>
            </CardContent>
          </Card>
            ))}
          </div>

          <div className="mt-16 text-center">
            <div className="inline-flex items-center gap-6 p-6 rounded-[2rem] bg-white/5 border border-white/10 backdrop-blur-sm">
              <div className="flex -space-x-3">
                {[1,2,3,4,5].map(i => (
                  <div key={i} className="h-10 w-10 rounded-full border-2 border-[#0C1E33] bg-blue-600 flex items-center justify-center text-[10px] font-black text-white shadow-xl">
                    {String.fromCharCode(64 + i)}
                  </div>
                ))}
              </div>
              <p className="text-white/60 text-sm font-bold">
                Join <span className="text-white font-black">10,000+</span> satisfied clients worldwide.
              </p>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-slate-950 text-white/40 py-20 px-4 border-t border-white/5">
        <div className="container mx-auto max-w-6xl">
          <div className="grid md:grid-cols-4 gap-12 mb-12">
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="bg-blue-600 p-1.5 rounded-xl">
                  <img src="/logo.png" alt="DATAhive Logo" className="h-6 w-6 object-contain brightness-0 invert" />
                </div>
                <span className="text-xl font-black text-white tracking-tighter">DATAhive</span>
              </div>
              <p className="text-sm font-medium leading-relaxed">
                India's leading winter data and WhatsApp marketing platform. Built for global scaling.
              </p>
            </div>
            <div>
              <h4 className="font-black text-white text-xs uppercase tracking-widest mb-6">Product</h4>
              <ul className="space-y-3 text-sm font-bold">
                <li><a href="#features" className="hover:text-blue-400 transition-colors">Features</a></li>
                <li><a href="#pricing" className="hover:text-blue-400 transition-colors">Pricing</a></li>
                <li><a href="#" className="hover:text-blue-400 transition-colors">Database</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-black text-white text-xs uppercase tracking-widest mb-6">Company</h4>
              <ul className="space-y-3 text-sm font-bold">
                <li><a href="#" className="hover:text-blue-400 transition-colors">About Us</a></li>
                <li><a href="/privacy" className="hover:text-blue-400 transition-colors">Privacy Policy</a></li>
                <li><a href="/terms" className="hover:text-blue-400 transition-colors">Terms & Conditions</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-black text-white text-xs uppercase tracking-widest mb-6">Contact</h4>
              <ul className="space-y-4 text-sm font-bold">
                <li className="flex items-center gap-3">
                  <div className="bg-white/5 p-2 rounded-lg"><Mail className="h-4 w-4 text-blue-400" /></div>
                  <span className="text-white/80">info@datahive.com</span>
                </li>
                <li className="flex items-center gap-3">
                  <div className="bg-white/5 p-2 rounded-lg"><Phone className="h-4 w-4 text-blue-400" /></div>
                  <span className="text-white/80">+91 90460 02676</span>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-white/5 pt-12 flex flex-col md:flex-row justify-between items-center gap-6">
            <p className="text-xs font-black uppercase tracking-widest">&copy; 2025 DATAhive. Stay Frozen.</p>
            <div className="flex gap-8 text-xs font-black uppercase tracking-widest text-white/40">
              <a href="/privacy" className="hover:text-blue-400 transition-colors">Privacy Policy</a>
              <a href="/terms" className="hover:text-blue-400 transition-colors">Terms & Conditions</a>
            </div>
          </div>
        </div>
      </footer>
      </div>

      {/* Social Proof Notification */}
      <div className={`fixed bottom-6 left-6 z-[100] transition-all duration-500 transform ${showNotification ? 'translate-y-0 opacity-100' : 'translate-y-12 opacity-0 pointer-events-none'}`}>
        <div className="bg-[#0C1E33]/90 backdrop-blur-xl p-4 rounded-2xl shadow-2xl border border-white/10 flex items-center gap-4 max-w-sm">
          <div className="h-12 w-12 bg-blue-500/20 rounded-full flex items-center justify-center shrink-0 border border-blue-400/20">
            <Check className="h-6 w-6 text-blue-400" />
          </div>
          <div>
            <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest leading-none mb-1">Recent Purchase</p>
            <p className="text-sm font-black text-white leading-tight">
              {recentBuyer.name} from {recentBuyer.location}
            </p>
            <p className="text-[11px] text-white/40 mt-1 flex items-center gap-1 font-bold italic">
              <Zap className="h-3 w-3 text-blue-400 fill-current" /> Just unfreezed the Global Bundle!
            </p>
          </div>
        </div>
      </div>

      {/* Global Processing Loader Overlay */}
      {isProcessing && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white/5 backdrop-blur-2xl p-8 rounded-[2.5rem] shadow-2xl border border-white/10 flex flex-col items-center gap-6 max-w-[320px] w-full text-center">
            <div className="relative">
              <div className="h-20 w-20 border-4 border-white/5 border-t-blue-400 rounded-full animate-spin"></div>
              <img src="/logo.png" alt="DH" className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 object-contain" />
            </div>
            <div>
              <h3 className="text-xl font-black text-white mb-2">Secure Winter Payment</h3>
              <p className="text-sm text-white/40 font-medium leading-relaxed">Please wait while we set up your secure icy gateway...</p>
            </div>
          </div>
        </div>
      )}

      {/* Checkout Dialog */}
      <Dialog open={isCheckoutOpen} onOpenChange={setIsCheckoutOpen}>
        <DialogContent className="sm:max-w-md bg-[#0C1E33] border-white/10 rounded-[2.5rem] text-white overflow-hidden">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black tracking-tighter">Winter Access Pass</DialogTitle>
            <DialogDescription className="text-white/40 font-bold">
              Enter your details to unfreeze the global database bundle instantly.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handlePayment} className="space-y-4 pt-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-white/40 ml-1">Full Name</label>
              <Input 
                required 
                placeholder="John Doe"
                className="h-14 bg-white/5 border-white/10 text-white rounded-2xl px-6"
                value={checkoutData.name}
                onChange={(e) => setCheckoutData({...checkoutData, name: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-white/40 ml-1">Email Address</label>
              <Input 
                required 
                type="email" 
                placeholder="john@example.com"
                className="h-14 bg-white/5 border-white/10 text-white rounded-2xl px-6"
                value={checkoutData.email}
                onChange={(e) => setCheckoutData({...checkoutData, email: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-white/40 ml-1">Mobile Number</label>
              <Input 
                required 
                type="tel" 
                placeholder="+91 90460 02676"
                className="h-14 bg-white/5 border-white/10 text-white rounded-2xl px-6"
                value={checkoutData.phone}
                onChange={(e) => setCheckoutData({...checkoutData, phone: e.target.value})}
              />
            </div>
            <Button 
              type="submit" 
              disabled={isProcessing}
              className="w-full bg-white text-blue-900 hover:bg-blue-50 h-14 text-xl font-black rounded-2xl shadow-2xl transition-all border-none"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Processing...
                </>
              ) : (
                'PURCHASE NOW (₹239)'
              )}
            </Button>
            <div className="pt-2 flex flex-col items-center gap-3">
              <div className="flex items-center gap-2 text-[10px] font-black uppercase text-white/30 tracking-widest">
                <Shield className="h-3 w-3" /> 100% Secure Checkout
              </div>
              <div className="bg-white/5 border border-white/10 px-4 py-2.5 rounded-xl flex items-center gap-2 w-full justify-center">
                <Award className="h-4 w-4 text-yellow-400" />
                <span className="text-[9px] font-black uppercase text-white/80 tracking-widest">7-Day Money Back Guarantee Included</span>
              </div>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Success Dialog */}
      <Dialog open={isPaymentSuccess} onOpenChange={setIsPaymentSuccess}>
        <DialogContent className="sm:max-w-md p-0 overflow-hidden bg-[#0C1E33] border-white/10 shadow-2xl rounded-[2.5rem]">
          <div className="bg-gradient-to-br from-blue-600 to-blue-800 px-6 py-14 text-center text-white relative">
            <div className="absolute inset-0 bg-white/5 opacity-20 pointer-events-none overflow-hidden">
              <Database className="w-64 h-64 absolute -bottom-10 -right-10 rotate-12" />
            </div>
            <div className="h-28 w-28 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-6 border-4 border-white/30 backdrop-blur-sm shadow-inner animate-in zoom-in duration-500">
              <Check className="h-14 w-14 text-white" />
            </div>
            <h2 className="text-4xl font-black mb-2 tracking-tighter">Bundle Unfreezed!</h2>
            <p className="text-blue-100 font-bold opacity-80 uppercase tracking-widest text-xs">Access Granted • Verified</p>
          </div>
          
          <div className="p-8 md:p-12 text-center bg-slate-950">
            <div className="space-y-10">
              <div className="space-y-3">
                <h3 className="text-3xl font-black text-white tracking-tighter">Welcome to DATAhive Winter!</h3>
                <p className="text-white/40 text-sm font-medium leading-relaxed">
                  Thank you for your trust. You can now access the full 132Cr India & 3B USA database bundle.
                </p>
              </div>

              <a 
                href={dbLink}
                target="_blank" 
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-4 bg-white text-blue-900 hover:bg-blue-50 font-black py-7 px-8 rounded-2xl text-2xl transition-all shadow-2xl hover:-translate-y-1 active:scale-95 group border-none"
              >
                <Database className="h-8 w-8 group-hover:scale-110 transition-transform" />
                ACCESS DATABASE
                <ArrowRight className="h-7 w-7 group-hover:translate-x-1 transition-transform" />
              </a>

              <div className="pt-4">
                <p className="text-[10px] text-white/20 font-black uppercase tracking-[0.3em] flex items-center justify-center gap-3">
                  <Shield className="h-4 w-4 text-blue-400" />
                  SECURE LIFETIME WINTER ACCESS
                </p>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
