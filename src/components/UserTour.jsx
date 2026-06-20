import React, { useState, useEffect, useRef } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { ArrowRight, ArrowLeft, X, Sparkles } from 'lucide-react';

export default function UserTour({ onComplete }) {
  const { t } = useLanguage();
  const [currentStep, setCurrentStep] = useState(0);
  const [highlightStyle, setHighlightStyle] = useState({});
  const [cardStyle, setCardStyle] = useState({});
  const cardRef = useRef(null);

  // Define steps
  const steps = [
    {
      target: null, // Welcome step
      titleKey: "tourWelcomeTitle",
      descKey: "tourWelcomeDesc"
    },
    {
      target: '[data-tour="dashboard"]',
      titleKey: "tourDashboardTitle",
      descKey: "tourDashboardDesc"
    },
    {
      target: '[data-tour="symptomAnalyzer"]',
      titleKey: "tourSymptomAnalyzerTitle",
      descKey: "tourSymptomAnalyzerDesc"
    },
    {
      target: '[data-tour="reportAnalysis"]',
      titleKey: "tourReportAnalysisTitle",
      descKey: "tourReportAnalysisDesc"
    },
    {
      target: '[data-tour="findDoctors"]',
      titleKey: "tourFindDoctorsTitle",
      descKey: "tourFindDoctorsDesc"
    },
    {
      target: '[data-tour="languageSelector"]',
      titleKey: "tourLanguageSelectorTitle",
      descKey: "tourLanguageSelectorDesc"
    },
    {
      target: '[data-tour="helpCenter"]',
      titleKey: "tourHelpCenterTitle",
      descKey: "tourHelpCenterDesc"
    }
  ];

  // Update spotlight and card positioning on step or window resize
  useEffect(() => {
    const handlePosition = () => {
      const step = steps[currentStep];
      if (!step) return;

      if (!step.target) {
        // Welcome step: Center on screen
        setHighlightStyle({
          position: 'fixed',
          top: '50%',
          left: '50%',
          width: '0px',
          height: '0px',
          boxShadow: '0 0 0 9999px rgba(8, 13, 26, 0.8)',
          zIndex: 9998,
          pointerEvents: 'none'
        });

        setCardStyle({
          position: 'fixed',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          zIndex: 9999,
          width: '90%',
          maxWidth: '420px'
        });
        return;
      }

      const element = document.querySelector(step.target);
      if (!element) {
        // Fallback if target element is not rendered
        setHighlightStyle({
          position: 'fixed',
          top: '50%',
          left: '50%',
          width: '0px',
          height: '0px',
          boxShadow: '0 0 0 9999px rgba(8, 13, 26, 0.8)',
          zIndex: 9998,
          pointerEvents: 'none'
        });
        setCardStyle({
          position: 'fixed',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          zIndex: 9999,
          width: '90%',
          maxWidth: '420px'
        });
        return;
      }

      // Element exists: get coordinates
      const rect = element.getBoundingClientRect();
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });

      // Add a slight padding to the highlight
      const pad = 6;
      setHighlightStyle({
        position: 'fixed',
        top: `${rect.top - pad}px`,
        left: `${rect.left - pad}px`,
        width: `${rect.width + pad * 2}px`,
        height: `${rect.height + pad * 2}px`,
        boxShadow: '0 0 0 9999px rgba(8, 13, 26, 0.8), 0 0 15px rgba(0, 201, 167, 0.5)',
        border: '2px solid #00C9A7',
        borderRadius: '8px',
        zIndex: 9998,
        pointerEvents: 'none',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
      });

      // Calculate Tour Tooltip Card placement
      const isMobile = window.innerWidth < 768;
      if (isMobile) {
        // Mobile layout: Fixed bottom drawer/sheet for readability
        setCardStyle({
          position: 'fixed',
          bottom: '20px',
          left: '5%',
          width: '90%',
          zIndex: 9999,
          transition: 'all 0.3s ease'
        });
      } else {
        // Desktop layout: Intelligent placement
        let cardTop = rect.top;
        let cardLeft = rect.right + 20;

        // Special placement for Language Selector (header element)
        if (step.target.includes('languageSelector')) {
          cardLeft = rect.left + rect.width / 2 - 180; // center tooltip horizontally below selector
          cardTop = rect.bottom + 20;
        } else {
          // Default side-nav placement (vertically centered relative to nav target)
          cardTop = rect.top + rect.height / 2 - 80;
        }

        // Bound checks to prevent tooltip from going off-screen
        const screenWidth = window.innerWidth;
        const screenHeight = window.innerHeight;
        const cardWidth = 360;
        const cardHeight = 220;

        if (cardLeft + cardWidth > screenWidth) {
          cardLeft = rect.left - cardWidth - 20; // Flip to left side
        }
        if (cardLeft < 0) {
          cardLeft = 20;
        }
        if (cardTop + cardHeight > screenHeight) {
          cardTop = screenHeight - cardHeight - 20;
        }
        if (cardTop < 0) {
          cardTop = 20;
        }

        setCardStyle({
          position: 'fixed',
          top: `${cardTop}px`,
          left: `${cardLeft}px`,
          width: `${cardWidth}px`,
          zIndex: 9999,
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
        });
      }
    };

    // Delay calculation slightly to allow layout changes/scrolling to stabilize
    const timer = setTimeout(handlePosition, 100);
    window.addEventListener('resize', handlePosition);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', handlePosition);
    };
  }, [currentStep]);

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete();
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const currentStepData = steps[currentStep];

  return (
    <>
      {/* Dimming Spotlight Overlay */}
      <div style={highlightStyle} />

      {/* Tour Modal/Card */}
      <div 
        ref={cardRef}
        style={cardStyle}
        className="premium-card p-6 shadow-2xl bg-navy-surface border border-[#ffffff07] rounded-2xl relative overflow-hidden backdrop-blur-md"
      >
        {/* Progress Bar */}
        <div className="absolute top-0 left-0 w-full h-[3px] bg-navy-elevated">
          <div 
            className="h-full bg-teal shadow-[0_0_8px_var(--teal-glow)] transition-all duration-300"
            style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
          />
        </div>

        {/* Skip button in header */}
        <button 
          onClick={onComplete}
          className="absolute top-4 right-4 text-[#8A9BC4] hover:text-[#EEF2FF] p-1.5 rounded-full hover:bg-navy-elevated transition-colors"
        >
          <X size={16} />
        </button>

        {/* Welcome Icon or Step Indicator */}
        <div className="flex items-center gap-2 mb-3">
          {currentStep === 0 ? (
            <div className="p-1.5 rounded-lg bg-teal/10 border border-teal/20 text-teal animate-pulse">
              <Sparkles size={16} />
            </div>
          ) : (
            <span className="text-[10px] uppercase font-extrabold tracking-widest text-teal px-2 py-0.5 rounded bg-teal/10 border border-teal/20">
              Step {currentStep} of {steps.length - 1}
            </span>
          )}
        </div>

        {/* Translation Content */}
        <h3 className="text-lg font-bold text-[#EEF2FF] mb-2 leading-snug">
          {t(currentStepData.titleKey)}
        </h3>
        <p className="text-xs text-[#8A9BC4] leading-relaxed mb-6">
          {t(currentStepData.descKey)}
        </p>

        {/* Actions Footer */}
        <div className="flex items-center justify-between border-t border-[#ffffff05] pt-4">
          <button
            onClick={onComplete}
            className="text-xs text-[#8A9BC4] hover:text-[#EEF2FF] transition-colors py-2"
          >
            {t('tourSkip')}
          </button>

          <div className="flex items-center gap-2">
            {currentStep > 0 && (
              <button
                onClick={handleBack}
                className="flex items-center gap-1 text-xs bg-navy-elevated hover:bg-[#ffffff07] text-[#EEF2FF] border border-[#ffffff05] rounded-lg px-3 py-2 transition-colors cursor-pointer"
              >
                <ArrowLeft size={12} />
                {t('tourPrev')}
              </button>
            )}

            <button
              onClick={handleNext}
              className="flex items-center gap-1 text-xs teal-btn rounded-lg px-4 py-2 font-bold cursor-pointer"
            >
              {currentStep === steps.length - 1 ? (
                <>
                  {t('tourFinish')}
                </>
              ) : (
                <>
                  {t('tourNext')}
                  <ArrowRight size={12} />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
