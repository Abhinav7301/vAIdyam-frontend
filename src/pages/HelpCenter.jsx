import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { 
  BookOpen, 
  HelpCircle, 
  Search, 
  ChevronDown, 
  ChevronUp, 
  Stethoscope, 
  FileText, 
  UserCheck, 
  Sparkles,
  ShieldAlert,
  ArrowRight
} from 'lucide-react';

export default function HelpCenter() {
  const { t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [openFaq, setOpenFaq] = useState(null);

  const steps = [
    {
      icon: Stethoscope,
      title: t('step1Title'),
      desc: t('step1Desc'),
      color: "text-teal"
    },
    {
      icon: FileText,
      title: t('step2Title'),
      desc: t('step2Desc'),
      color: "text-blue-soft"
    },
    {
      icon: UserCheck,
      title: t('step3Title'),
      desc: t('step3Desc'),
      color: "text-teal"
    },
    {
      icon: Sparkles,
      title: t('step4Title'),
      desc: t('step4Desc'),
      color: "text-amber-warn"
    }
  ];

  const faqs = [
    {
      q: t('faqQ1'),
      a: t('faqA1')
    },
    {
      q: t('faqQ2'),
      a: t('faqA2')
    },
    {
      q: t('faqQ3'),
      a: t('faqA3')
    },
    {
      q: t('faqQ4'),
      a: t('faqA4')
    },
    {
      q: t('faqQ5'),
      a: t('faqA5')
    },
    {
      q: t('faqQ6'),
      a: t('faqA6')
    }
  ];

  const filteredFaqs = faqs.filter(
    faq => faq.q.toLowerCase().includes(searchQuery.toLowerCase()) || 
           faq.a.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const toggleFaq = (idx) => {
    setOpenFaq(openFaq === idx ? null : idx);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
      
      {/* Top Welcome Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-navy-surface border border-[#ffffff07] rounded-2xl p-6 md:p-8 relative overflow-hidden shadow-xl">
        <div className="absolute -right-16 -top-16 w-32 h-32 bg-[#00C9A7]/10 blur-3xl rounded-full"></div>
        <div className="z-10 space-y-2">
          <div className="flex items-center gap-2 text-teal">
            <BookOpen size={20} />
            <span className="text-xs font-bold uppercase tracking-wider">{t('helpOnboarding')}</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-[#EEF2FF]">{t('helpCenterTitle')}</h2>
          <p className="text-sm text-[#8A9BC4] max-w-xl">
            {t('helpCenterDesc')}
          </p>
        </div>
      </div>

      {/* User Guide and Steps */}
      <section className="bg-navy-surface border border-[#ffffff07] rounded-2xl p-6 md:p-8 shadow-lg space-y-6">
        <div className="border-b border-[#ffffff07] pb-4">
          <h3 className="text-lg font-bold text-[#EEF2FF] flex items-center gap-2">
            <Sparkles className="text-teal" size={20} /> {t('appGuideTitle')}
          </h3>
          <p className="text-xs text-[#8A9BC4] mt-1">
            {t('understandingThoughtProcess')}
          </p>
        </div>

        <p className="text-sm text-[#8A9BC4] leading-relaxed">
          {t('guideIntro')}
        </p>

        {/* Step Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div key={idx} className="bg-navy-elevated/40 border border-[#ffffff07] rounded-xl p-5 hover:border-teal/20 transition-all duration-300">
                <div className="flex items-center gap-3 mb-3">
                  <div className={`p-2 rounded-lg bg-navy-elevated border border-[#ffffff07] ${step.color}`}>
                    <Icon size={18} />
                  </div>
                  <h4 className="text-sm font-bold text-[#EEF2FF]">{step.title}</h4>
                </div>
                <p className="text-xs text-[#8A9BC4] leading-relaxed">
                  {step.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* FAQs Section */}
      <section className="bg-navy-surface border border-[#ffffff07] rounded-2xl p-6 md:p-8 shadow-lg space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#ffffff07] pb-4">
          <div>
            <h3 className="text-lg font-bold text-[#EEF2FF] flex items-center gap-2">
              <HelpCircle className="text-teal" size={20} /> {t('faqTitle')}
            </h3>
            <p className="text-xs text-[#8A9BC4] mt-1">
              {t('faqDesc')}
            </p>
          </div>

          {/* Search box */}
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-2.5 text-[#8A9BC4]" size={16} />
            <input
              type="text"
              placeholder={t('searchQueries')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-navy-elevated border border-[#ffffff07] rounded-lg pl-9 pr-4 py-2 text-xs text-[#EEF2FF] placeholder-[#5A6A8E] focus:outline-none focus:border-teal transition-all"
            />
          </div>
        </div>

        {/* FAQs Accordion */}
        <div className="space-y-3">
          {filteredFaqs.length > 0 ? (
            filteredFaqs.map((faq, idx) => (
              <div 
                key={idx} 
                className="bg-navy-elevated/20 border border-[#ffffff07] rounded-xl overflow-hidden transition-all duration-300"
              >
                <button
                  onClick={() => toggleFaq(idx)}
                  className="w-full flex items-center justify-between p-4 text-left font-semibold text-xs md:text-sm text-[#EEF2FF] hover:bg-navy-elevated/40 transition-colors"
                >
                  <span>{faq.q}</span>
                  {openFaq === idx ? (
                    <ChevronUp size={16} className="text-teal" />
                  ) : (
                    <ChevronDown size={16} className="text-[#8A9BC4]" />
                  )}
                </button>
                
                {openFaq === idx && (
                  <div className="p-4 border-t border-[#ffffff07] bg-navy-elevated/20 text-xs md:text-sm text-[#8A9BC4] leading-relaxed animate-slide-down">
                    {faq.a}
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="text-center py-8">
              <ShieldAlert className="mx-auto text-amber-warn mb-2" size={32} />
              <p className="text-sm text-[#8A9BC4]">{t('noFaqsFound')}</p>
            </div>
          )}
        </div>
      </section>

    </div>
  );
}
