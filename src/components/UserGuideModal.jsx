import React, { useState } from 'react';
import { 
  Stethoscope, 
  FileText, 
  UserCheck, 
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Check
} from 'lucide-react';
import logoImg from '../assets/logo.png';

export default function UserGuideModal({ onAgree }) {
  const [agreed, setAgreed] = useState(false);

  const steps = [
    {
      icon: Stethoscope,
      title: "1. Analyze Symptoms",
      desc: "Input your health symptoms to receive instant, multi-lingual AI probabilistic assessments and guidance.",
      color: "text-teal"
    },
    {
      icon: FileText,
      title: "2. Decode Lab Reports",
      desc: "Upload diagnostic test reports or PDFs to get automated, easy-to-understand explanations of biomarkers.",
      color: "text-blue-soft"
    },
    {
      icon: UserCheck,
      title: "3. Connect with Specialists",
      desc: "Browse certified specialist doctors based on your AI report findings and book clinical consultations.",
      color: "text-teal"
    },
    {
      icon: Sparkles,
      title: "4. Track & Manage Requests",
      desc: "Monitor your booked appointments, active prescriptions, and notifications in real-time.",
      color: "text-amber-warn"
    }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/60 backdrop-blur-md p-4 overflow-y-auto">
      {/* Modal Container */}
      <div className="relative w-full max-w-2xl bg-navy-surface border border-[#ffffff07] rounded-2xl shadow-2xl p-6 md:p-8 my-8 transition-all duration-300">
        
        {/* Decorative subtle background glows */}
        <div className="absolute -top-12 -left-12 h-48 w-48 rounded-full bg-teal/10 blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-12 -right-12 h-48 w-48 rounded-full bg-[#4F8EF7]/10 blur-3xl pointer-events-none"></div>

        {/* Header */}
        <div className="text-center mb-6 relative">
          <div className="inline-flex p-2 rounded-2xl bg-white mb-3 border border-white/10 shadow-sm flex items-center justify-center">
            <img src={logoImg} alt="vAIdyam Logo" className="h-12 w-auto object-contain" />
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-[#EEF2FF]">
            Welcome to <span className="text-gradient">vAIdyam</span>
          </h2>
          <p className="text-[#8A9BC4] text-sm mt-2 max-w-md mx-auto">
            Your personalized AI-powered digital healthcare assistant, designed to make professional medical guidance understandable and accessible in your language.
          </p>
        </div>

        {/* Thought Process Description Box */}
        <div className="bg-navy-elevated/40 border border-[#ffffff07] rounded-xl p-4 mb-6">
          <h3 className="text-[#EEF2FF] text-xs font-semibold uppercase tracking-wider mb-2 flex items-center gap-2">
            <ShieldCheck size={14} className="text-teal" /> Our Mission & Design
          </h3>
          <p className="text-xs text-[#8A9BC4] leading-relaxed">
            vAIdyam acts as a bridge between artificial intelligence and clinical practice. It uses generative AI models to translate medical complexity (symptoms and lab values) into intuitive reports, empowering you with information before you talk to our human medical specialists.
          </p>
        </div>

        {/* Step-by-Step Guide */}
        <div className="space-y-4 mb-8">
          <h3 className="text-[#EEF2FF] text-sm font-semibold uppercase tracking-wider mb-3">
            How to use vAIdyam in 4 steps:
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {steps.map((step, idx) => {
              const IconComponent = step.icon;
              return (
                <div 
                  key={idx} 
                  className="bg-navy-elevated/20 border border-[#ffffff07] rounded-xl p-4 hover:border-teal/20 transition-all duration-300 flex gap-3 group"
                >
                  <div className={`p-2.5 rounded-lg bg-navy-elevated border border-[#ffffff07] h-fit ${step.color} group-hover:scale-110 transition-transform duration-300`}>
                    <IconComponent size={18} />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-[#EEF2FF] mb-1">
                      {step.title}
                    </h4>
                    <p className="text-xs text-[#8A9BC4] leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Action / Agreement Box */}
        <div className="border-t border-[#ffffff07] pt-6 flex flex-col items-center gap-4">
          <label className="flex items-start gap-3 cursor-pointer group max-w-md">
            <div className="relative flex items-center justify-center mt-0.5">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="sr-only"
              />
              <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${
                agreed 
                  ? 'bg-teal border-teal shadow-[0_0_8px_var(--teal-glow)]' 
                  : 'bg-navy-elevated border-[#ffffff07] group-hover:border-teal/30'
              }`}>
                {agreed && <Check size={12} className="text-black stroke-[3]" />}
              </div>
            </div>
            <span className="text-xs text-[#8A9BC4] leading-tight select-none">
              I have read the user guide, understand the functions of the platform, and wish to continue to the dashboard.
            </span>
          </label>

          <button
            onClick={() => {
              if (agreed) onAgree();
            }}
            disabled={!agreed}
            className="w-full sm:w-auto min-w-[200px] teal-btn py-3 px-6 text-sm font-bold flex items-center justify-center gap-2 group cursor-pointer"
          >
            Agree & Continue 
            <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

      </div>
    </div>
  );
}
