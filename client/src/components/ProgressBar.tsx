/*
 * PROGRESS BAR: Elegant gold progress indicator
 * Enhanced with step dots and premium animations
 */

import { motion } from 'framer-motion';
import { useQuiz } from '@/contexts/QuizContext';
import { Check } from 'lucide-react';

export function ProgressBar() {
  const { progress, state, totalQuestions } = useQuiz();

  // Total steps including questions + contact form + scheduling
  const totalSteps = totalQuestions + 2;
  const currentStep = state.currentStep;

  // Calculate step label
  const getStepLabel = () => {
    if (state.currentStep < totalQuestions) {
      return `Question ${state.currentStep + 1} of ${totalQuestions}`;
    } else if (state.currentStep === totalQuestions) {
      return 'Your Information';
    } else if (state.currentStep === totalQuestions + 1) {
      return 'Schedule Consultation';
    } else {
      return 'Complete';
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto mb-6 md:mb-8">
      {/* Step indicator */}
      <div className="flex justify-between items-center mb-2 md:mb-3">
        <span className="text-xs md:text-sm text-muted-foreground font-medium">
          {getStepLabel()}
        </span>
        <span className="text-xs md:text-sm text-primary font-semibold">
          {Math.round(progress)}%
        </span>
      </div>

      {/* Progress bar container */}
      <div className="relative h-1.5 md:h-2 bg-white/[0.05] rounded-full overflow-hidden">
        {/* Progress fill */}
        <motion.div
          className="absolute inset-y-0 left-0 rounded-full"
          style={{
            background: 'linear-gradient(90deg, #D4A853 0%, #E8B923 50%, #F0C850 100%)',
          }}
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        />

        {/* Shine effect on progress */}
        <motion.div
          className="absolute inset-y-0 left-0 rounded-full overflow-hidden"
          style={{ width: `${progress}%` }}
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        >
          <div
            className="absolute inset-0"
            style={{
              background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.4) 50%, transparent 100%)',
              animation: 'shimmer 2s ease-in-out infinite',
            }}
          />
        </motion.div>
      </div>

      {/* Step dots - visible on larger screens */}
      <div className="hidden md:flex justify-between mt-3 px-1">
        {[...Array(totalSteps)].map((_, index) => {
          const isCompleted = index < currentStep;
          const isCurrent = index === currentStep;
          
          return (
            <div key={index} className="flex flex-col items-center">
              <motion.div
                initial={{ scale: 0.8 }}
                animate={{ 
                  scale: isCurrent ? 1.1 : 1,
                  backgroundColor: isCompleted ? '#D4A853' : isCurrent ? '#D4A853' : 'rgba(255,255,255,0.1)'
                }}
                className={`
                  w-2.5 h-2.5 rounded-full transition-all duration-300
                  ${isCompleted ? 'bg-primary' : isCurrent ? 'bg-primary ring-2 ring-primary/30 ring-offset-2 ring-offset-background' : 'bg-white/10'}
                `}
              >
                {isCompleted && (
                  <Check className="w-2.5 h-2.5 text-primary-foreground" />
                )}
              </motion.div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
