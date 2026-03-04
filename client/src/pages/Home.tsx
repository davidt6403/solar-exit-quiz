/*
 * HOME PAGE: Solar Exit Partners Lead Generation Quiz
 * Design: Dark Luxury Authority - rich black with gold accents
 * Features: Auto-advance, webhook integration, appointment scheduling,
 *           UTM tracking, personalized results, enrollment application,
 *           benefits overview, payment options, credit application,
 *           live agent support throughout
 * Mobile-first: Optimized for above-the-fold CTA visibility
 * Contact: (888) 918-3519 | info@solarexitpartners.com
 */

import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { QuizProvider, useQuiz } from '@/contexts/QuizContext';
import { ProgressBar } from '@/components/ProgressBar';
import { QuizQuestion } from '@/components/QuizQuestion';
import { ContactForm } from '@/components/ContactForm';
import { AppointmentScheduler } from '@/components/AppointmentScheduler';
import { PersonalizedResults } from '@/components/PersonalizedResults';
import { WelcomeScreen } from '@/components/WelcomeScreen';
import { EnrollmentForm } from '@/components/EnrollmentForm';
import { EnrollmentComplete } from '@/components/EnrollmentComplete';
import { BenefitsOverview } from '@/components/BenefitsOverview';
import { PaymentOptions } from '@/components/PaymentOptions';
import { CreditApplication } from '@/components/CreditApplication';
import { PaymentConfirmation } from '@/components/PaymentConfirmation';
import { LiveAgentModal } from '@/components/LiveAgentModal';
import { captureUTMData } from '@/lib/utmTracking';
import { ChevronLeft, Phone, Mail, Headphones } from 'lucide-react';

type QuizScreen = 
  | 'welcome' 
  | 'quiz' 
  | 'contact' 
  | 'appointment' 
  | 'results' 
  | 'enrollment' 
  | 'benefits'
  | 'payment-options'
  | 'credit-application'
  | 'payment-confirmation-full'
  | 'payment-confirmation-plan'
  | 'enrollment-complete';

function QuizContent() {
  const [currentScreen, setCurrentScreen] = useState<QuizScreen>('welcome');
  const [showLiveAgentModal, setShowLiveAgentModal] = useState(false);
  const { state, prevStep, totalQuestions } = useQuiz();

  // Capture UTM data on page load
  useEffect(() => {
    captureUTMData();
  }, []);

  // Sync screen state with quiz context
  useEffect(() => {
    // Only sync if we're in the quiz flow (not enrollment screens)
    const quizFlowScreens = ['quiz', 'contact', 'appointment'];
    const enrollmentFlowScreens = ['enrollment', 'benefits', 'payment-options', 'credit-application', 'payment-confirmation-full', 'payment-confirmation-plan', 'enrollment-complete'];
    
    const isInQuizFlow = quizFlowScreens.includes(currentScreen);
    const isInEnrollmentFlow = enrollmentFlowScreens.includes(currentScreen);
    
    if (isInQuizFlow) {
      if (state.currentStep < totalQuestions) {
        setCurrentScreen('quiz');
      } else if (state.currentStep === totalQuestions) {
        setCurrentScreen('contact');
      } else if (state.currentStep === totalQuestions + 1) {
        setCurrentScreen('appointment');
      } else if (state.currentStep > totalQuestions + 1) {
        setCurrentScreen('results');
      }
    } else if (!isInEnrollmentFlow && state.currentStep > totalQuestions + 1) {
      // If somehow we're past the quiz but not in enrollment, show results
      setCurrentScreen('results');
    }
  }, [state.currentStep, totalQuestions, currentScreen]);

  const handleStart = () => {
    setCurrentScreen('quiz');
  };

  const handleStartEnrollment = () => {
    setCurrentScreen('enrollment');
  };

  const handleEnrollmentComplete = () => {
    setCurrentScreen('benefits');
  };

  const handleBenefitsContinue = () => {
    setCurrentScreen('payment-options');
  };

  const handleSelectFullPayment = () => {
    setCurrentScreen('payment-confirmation-full');
  };

  const handleSelectPaymentPlan = () => {
    setCurrentScreen('credit-application');
  };

  const handleCreditAppComplete = () => {
    setCurrentScreen('payment-confirmation-plan');
  };

  const handleCreditAppBack = () => {
    setCurrentScreen('payment-options');
  };

  const handleBackFromEnrollment = () => {
    setCurrentScreen('results');
  };

  const handleBackFromBenefits = () => {
    setCurrentScreen('enrollment');
  };

  const handleBackFromPaymentOptions = () => {
    setCurrentScreen('benefits');
  };

  const openLiveAgentModal = () => {
    setShowLiveAgentModal(true);
  };

  const closeLiveAgentModal = () => {
    setShowLiveAgentModal(false);
  };

  // Determine which screen to show
  const renderContent = () => {
    switch (currentScreen) {
      case 'welcome':
        return <WelcomeScreen onStart={handleStart} />;
      
      case 'quiz':
        return <QuizQuestion />;
      
      case 'contact':
        return <ContactForm />;
      
      case 'appointment':
        return <AppointmentScheduler />;
      
      case 'results':
        return <PersonalizedResults onStartEnrollment={handleStartEnrollment} />;
      
      case 'enrollment':
        return (
          <EnrollmentForm 
            onComplete={handleEnrollmentComplete} 
            onBack={handleBackFromEnrollment}
            onSpeakWithAgent={openLiveAgentModal}
          />
        );
      
      case 'benefits':
        return (
          <BenefitsOverview 
            onContinue={handleBenefitsContinue}
            onBack={handleBackFromBenefits}
            onSpeakWithAgent={openLiveAgentModal}
          />
        );
      
      case 'payment-options':
        return (
          <PaymentOptions 
            onSelectFullPayment={handleSelectFullPayment}
            onSelectPaymentPlan={handleSelectPaymentPlan}
            onSpeakWithAgent={openLiveAgentModal}
          />
        );
      
      case 'credit-application':
        return (
          <CreditApplication 
            onComplete={handleCreditAppComplete}
            onBack={handleCreditAppBack}
            onSpeakWithAgent={openLiveAgentModal}
          />
        );
      
      case 'payment-confirmation-full':
        return (
          <PaymentConfirmation 
            paymentType="full"
            onSpeakWithAgent={openLiveAgentModal}
          />
        );
      
      case 'payment-confirmation-plan':
        return (
          <PaymentConfirmation 
            paymentType="plan"
            onSpeakWithAgent={openLiveAgentModal}
          />
        );
      
      case 'enrollment-complete':
        return <EnrollmentComplete />;
      
      default:
        return <WelcomeScreen onStart={handleStart} />;
    }
  };

  const showBackButton = 
    (currentScreen === 'quiz' && state.currentStep > 0) || 
    (currentScreen === 'contact') || 
    (currentScreen === 'appointment');
  
  const enrollmentFlowScreens = ['enrollment', 'benefits', 'payment-options', 'credit-application', 'payment-confirmation-full', 'payment-confirmation-plan', 'enrollment-complete'];
  const isComplete = currentScreen === 'results' || enrollmentFlowScreens.includes(currentScreen);
  const isWelcomeScreen = currentScreen === 'welcome';
  const showLiveAgentButton = enrollmentFlowScreens.includes(currentScreen) && 
    !['payment-confirmation-full', 'payment-confirmation-plan', 'enrollment-complete'].includes(currentScreen);

  return (
    <div
      className="min-h-screen min-h-[100dvh] flex flex-col relative overflow-hidden"
      style={{
        background: 'linear-gradient(180deg, #000000 0%, #0a0a0a 50%, #050505 100%)',
      }}
    >
      {/* Animated background grid */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div 
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `
              linear-gradient(rgba(212, 168, 83, 0.5) 1px, transparent 1px),
              linear-gradient(90deg, rgba(212, 168, 83, 0.5) 1px, transparent 1px)
            `,
            backgroundSize: '60px 60px',
          }}
        />
      </div>

      {/* Animated floating orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(5)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full blur-3xl"
            style={{
              width: `${150 + i * 80}px`,
              height: `${150 + i * 80}px`,
              background: `radial-gradient(circle, rgba(212, 168, 83, ${0.12 - i * 0.02}) 0%, transparent 70%)`,
              left: `${5 + i * 20}%`,
              top: `${10 + (i % 3) * 30}%`,
            }}
            animate={{
              y: [0, -30, 0],
              x: [0, 15, 0],
              scale: [1, 1.1, 1],
              opacity: [0.4, 0.7, 0.4],
            }}
            transition={{
              duration: 6 + i * 2,
              repeat: Infinity,
              ease: "easeInOut",
              delay: i * 0.8,
            }}
          />
        ))}
      </div>

      {/* Subtle noise texture overlay */}
      <div 
        className="absolute inset-0 opacity-[0.015] pointer-events-none mix-blend-overlay"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* Top gradient glow */}
      <div 
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at center, rgba(212, 168, 83, 0.08) 0%, transparent 70%)',
        }}
      />

      {/* Top gold accent line with glow */}
      <motion.div 
        className="absolute top-0 left-0 right-0 h-[1px]"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 1, ease: "easeOut" }}
        style={{
          background: 'linear-gradient(90deg, transparent 0%, #D4A853 50%, transparent 100%)',
          boxShadow: '0 0 20px rgba(212, 168, 83, 0.5), 0 0 40px rgba(212, 168, 83, 0.3)',
        }}
      />

      {/* Header with enhanced logo */}
      <header className={`relative z-10 px-4 ${isWelcomeScreen ? 'py-4 md:py-6' : 'py-4 md:py-5'}`}>
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          {/* Back button */}
          {showBackButton ? (
            <motion.button
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              onClick={prevStep}
              className="flex items-center gap-1 text-muted-foreground hover:text-primary transition-all duration-300 group"
            >
              <ChevronLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
              <span className="text-sm hidden sm:inline">Back</span>
            </motion.button>
          ) : (
            <div className="w-8" />
          )}

          {/* Placeholder for centered layout */}
          <div className="w-8" />

          {/* Phone number - hidden on mobile */}
          <motion.a
            href="tel:+18889183519"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="hidden md:flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
          >
            <Phone className="w-4 h-4" />
            <span>(888) 918-3519</span>
          </motion.a>
          <div className="w-8 md:hidden" />
        </div>
      </header>

      {/* Progress bar */}
      {(currentScreen === 'quiz' || currentScreen === 'contact' || currentScreen === 'appointment') && (
        <motion.div 
          className="relative z-10 px-4"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <ProgressBar />
        </motion.div>
      )}

      {/* Main content */}
      <main className={`relative z-10 flex-1 flex items-center justify-center px-4 ${isWelcomeScreen ? 'py-2 md:py-8' : 'py-4 md:py-8'} ${enrollmentFlowScreens.includes(currentScreen) ? 'overflow-y-auto' : ''}`}>
        <AnimatePresence mode="wait">
          <motion.div
            key={currentScreen}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="w-full"
          >
            {renderContent()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Floating Live Agent Button - shown during enrollment flow */}
      {showLiveAgentButton && (
        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          onClick={openLiveAgentModal}
          className="fixed bottom-20 right-4 md:bottom-8 md:right-8 z-40 flex items-center gap-2 px-4 py-3 bg-primary text-primary-foreground rounded-full shadow-lg hover:bg-primary/90 transition-all group"
          style={{
            boxShadow: '0 4px 20px rgba(212, 168, 83, 0.4)',
          }}
        >
          <Headphones className="w-5 h-5" />
          <span className="hidden md:inline font-medium">Speak with Agent</span>
        </motion.button>
      )}

      {/* Footer with contact info */}
      <footer className={`relative z-10 px-4 ${isWelcomeScreen ? 'py-3 md:py-6' : 'py-4 md:py-5'}`}>
        <div className="max-w-4xl mx-auto">
          {/* Contact links - visible on mobile */}
          <motion.div 
            className="flex items-center justify-center gap-4 mb-3 md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <a 
              href="tel:+18889183519" 
              className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>(888) 918-3519</span>
            </a>
            <span className="text-muted-foreground/30">|</span>
            <a 
              href="mailto:info@solarexitpartners.com" 
              className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Email Us</span>
            </a>
          </motion.div>
          
          {/* Copyright */}
          <motion.p 
            className="text-xs md:text-sm text-muted-foreground/50 text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
          >
            © {new Date().getFullYear()} Solar Exit Partners, Inc. All rights reserved.
          </motion.p>
        </div>
      </footer>

      {/* Decorative corner accents with animation */}
      <motion.div 
        className="absolute top-0 right-0 w-48 md:w-80 h-48 md:h-80 pointer-events-none"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 0.5 }}
        style={{
          background: 'radial-gradient(circle at top right, rgba(212, 168, 83, 0.12) 0%, transparent 60%)',
        }}
      />
      <motion.div 
        className="absolute bottom-0 left-0 w-48 md:w-80 h-48 md:h-80 pointer-events-none"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 0.7 }}
        style={{
          background: 'radial-gradient(circle at bottom left, rgba(212, 168, 83, 0.08) 0%, transparent 60%)',
        }}
      />

      {/* Bottom gradient fade */}
      <div 
        className="absolute bottom-0 left-0 right-0 h-32 pointer-events-none"
        style={{
          background: 'linear-gradient(to top, rgba(0,0,0,0.5) 0%, transparent 100%)',
        }}
      />

      {/* Live Agent Modal */}
      <LiveAgentModal 
        isOpen={showLiveAgentModal} 
        onClose={closeLiveAgentModal} 
      />
    </div>
  );
}

export default function Home() {
  return (
    <QuizProvider>
      <QuizContent />
    </QuizProvider>
  );
}
