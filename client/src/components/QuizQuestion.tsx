/*
 * QUIZ QUESTION: Individual question display with auto-advance
 * Enhanced with premium visual effects and smooth animations
 */

import { motion, AnimatePresence } from 'framer-motion';
import { useQuiz } from '@/contexts/QuizContext';
import { Check, ChevronRight } from 'lucide-react';

export function QuizQuestion() {
  const { currentQuestion, setAnswer, nextStep, state } = useQuiz();

  if (!currentQuestion) return null;

  const handleSelect = (value: string) => {
    setAnswer(currentQuestion.id, value);
    // Auto-advance after a brief delay for visual feedback
    setTimeout(() => {
      nextStep();
    }, 400);
  };

  const selectedValue = state.answers[currentQuestion.id];

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={currentQuestion.id}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="w-full max-w-2xl mx-auto px-2"
      >
        {/* Question */}
        <div className="text-center mb-6 md:mb-8">
          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-2xl sm:text-3xl md:text-4xl font-semibold mb-2 md:mb-3 text-foreground"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {currentQuestion.question}
          </motion.h2>
          {currentQuestion.subtext && (
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="text-muted-foreground text-sm md:text-lg"
            >
              {currentQuestion.subtext}
            </motion.p>
          )}
        </div>

        {/* Options */}
        <div className="space-y-2.5 md:space-y-3">
          {currentQuestion.options.map((option, index) => {
            const isSelected = selectedValue === option.value;

            return (
              <motion.button
                key={option.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: index * 0.08 }}
                onClick={() => handleSelect(option.value)}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                className={`
                  group w-full p-4 md:p-5 rounded-xl text-left
                  border transition-all duration-300
                  ${isSelected
                    ? 'border-primary bg-gradient-to-r from-primary/15 to-primary/5 shadow-lg shadow-primary/20'
                    : 'border-white/[0.08] bg-white/[0.02] hover:border-primary/40 hover:bg-white/[0.04]'
                  }
                `}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 md:gap-4">
                    {/* Option letter indicator */}
                    <div
                      className={`
                        w-8 h-8 md:w-10 md:h-10 rounded-lg flex items-center justify-center
                        text-sm md:text-base font-semibold transition-all duration-300
                        ${isSelected
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-white/[0.05] text-muted-foreground group-hover:bg-primary/20 group-hover:text-primary'
                        }
                      `}
                    >
                      {String.fromCharCode(65 + index)}
                    </div>
                    
                    <span
                      className={`text-base md:text-lg font-medium transition-colors ${
                        isSelected ? 'text-primary' : 'text-foreground group-hover:text-foreground'
                      }`}
                    >
                      {option.text}
                    </span>
                  </div>

                  {/* Selection indicator */}
                  <div
                    className={`
                      w-6 h-6 md:w-7 md:h-7 rounded-full border-2 flex items-center justify-center
                      transition-all duration-300 flex-shrink-0
                      ${isSelected
                        ? 'border-primary bg-primary'
                        : 'border-white/20 group-hover:border-primary/50'
                      }
                    `}
                  >
                    {isSelected ? (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ duration: 0.2 }}
                      >
                        <Check className="w-3.5 h-3.5 md:w-4 md:h-4 text-primary-foreground" />
                      </motion.div>
                    ) : (
                      <ChevronRight className="w-3.5 h-3.5 md:w-4 md:h-4 text-white/30 group-hover:text-primary/50 transition-colors" />
                    )}
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Helper text */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-center text-xs md:text-sm text-muted-foreground/60 mt-4 md:mt-6"
        >
          Select an option to continue
        </motion.p>
      </motion.div>
    </AnimatePresence>
  );
}
