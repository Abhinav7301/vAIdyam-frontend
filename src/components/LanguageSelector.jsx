import React, { useState, useEffect, useRef } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { Globe, ChevronDown, Check } from 'lucide-react';

const languagesList = [
  { code: 'en', native: 'English', english: 'English', flag: '🇮🇳' },
  { code: 'te', native: 'తెలుగు', english: 'Telugu', flag: '🇮🇳' },
  { code: 'hi', native: 'हिंदी', english: 'Hindi', flag: '🇮🇳' },
  { code: 'ta', native: 'தமிழ்', english: 'Tamil', flag: '🇮🇳' },
  { code: 'kn', native: 'ಕನ್ನಡ', english: 'Kannada', flag: '🇮🇳' },
  { code: 'ml', native: 'മലയാളം', english: 'Malayalam', flag: '🇮🇳' }
];

export default function LanguageSelector() {
  const { language, setLanguage } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const currentLang = languagesList.find(l => l.code === language) || languagesList[0];

  return (
    <div 
      ref={containerRef} 
      data-tour="languageSelector"
      className="relative inline-block text-left font-sans z-40"
      style={{ fontFamily: "'Noto Sans', sans-serif" }}
    >
      {/* Dropdown Trigger */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-2 bg-navy-surface dark:bg-navy-surface border border-[#ffffff07] hover:border-teal rounded-lg px-3 py-2 text-xs md:text-sm font-semibold text-[#EEF2FF] shadow-sm hover:shadow-[0_0_8px_var(--teal-glow)] transition-all duration-200 cursor-pointer outline-none"
      >
        <Globe size={16} className="text-[#8A9BC4] hover:text-teal transition-colors" />
        <span className="truncate max-w-[80px] sm:max-w-none">{currentLang.native}</span>
        <ChevronDown 
          size={14} 
          className={`text-[#8A9BC4] transition-transform duration-200 ${isOpen ? 'rotate-180 text-teal' : ''}`} 
        />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute right-0 mt-2 min-w-[210px] bg-navy-surface border border-[#ffffff07] rounded-xl shadow-xl overflow-hidden transition-all duration-200 origin-top-right z-50">
          <div className="py-1">
            {languagesList.map((lang) => {
              const isActive = lang.code === language;
              return (
                <button
                  key={lang.code}
                  onClick={() => {
                    setLanguage(lang.code);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-4 py-2.5 text-left text-xs md:text-sm font-medium transition-all duration-150 border-b border-[#ffffff03] last:border-b-0 cursor-pointer ${
                    isActive 
                      ? 'bg-teal/10 text-teal' 
                      : 'text-[#8A9BC4] hover:text-[#EEF2FF] hover:bg-navy-elevated/40'
                  }`}
                  style={{ height: '40px' }}
                >
                  <div className="flex items-center space-x-3">
                    <span className="text-base">{lang.flag}</span>
                    <span className="truncate font-semibold">{lang.native}</span>
                    <span className="text-[10px] text-[#5A6A8E] truncate">({lang.english})</span>
                  </div>
                  {isActive && (
                    <Check size={14} className="text-teal stroke-[3]" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
