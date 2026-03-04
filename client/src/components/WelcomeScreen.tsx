/*
 * WELCOME SCREEN: Initial landing for the quiz
 * Mobile-first design with CTA visible above the fold
 * Enhanced with premium visual elements and professional animations
 * SEO optimized with H2 headings and keyword-rich content
 */

import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { ArrowRight, Clock, Shield, CheckCircle, Zap } from 'lucide-react';

interface WelcomeScreenProps {
  onStart: () => void;
}

export function WelcomeScreen({ onStart }: WelcomeScreenProps) {
  const benefits = [
    { icon: Clock, text: '2 min', label: 'Quick' },
    { icon: Shield, text: 'Private', label: 'Confidential' },
    { icon: CheckCircle, text: 'Free', label: 'No Cost' },
  ];

  // Set SEO-optimized title on mount
  useEffect(() => {
    document.title = 'Free Solar Contract Exit Quiz | Solar Exit Partners';
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.5 }}
      className="w-full max-w-2xl mx-auto text-center flex flex-col justify-center min-h-[calc(100vh-200px)] md:min-h-0 py-2 md:py-0"
    >
      {/* Main Heading (H1) with gradient animation */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.15 }}
        className="mb-4 md:mb-6 px-2"
      >
        <h1
          className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold leading-tight"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          <span className="text-foreground">Break Free From Your</span>
          <br />
          <motion.span 
            className="inline-block bg-gradient-to-r from-amber-400 via-primary to-amber-500 bg-clip-text text-transparent"
            animate={{ 
              backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
            }}
            transition={{ duration: 5, repeat: Infinity }}
            style={{ backgroundSize: '200% 200%' }}
          >
            Solar Contract
          </motion.span>
        </h1>
      </motion.div>

      {/* H2 Subheading with keywords */}
      <motion.h2
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="text-sm sm:text-base md:text-lg text-muted-foreground mb-6 md:mb-10 max-w-lg mx-auto px-4 leading-relaxed font-normal"
        style={{ fontFamily: 'var(--font-body)' }}
      >
        Free assessment to discover your <strong className="text-primary font-medium">solar contract exit</strong> options.
      </motion.h2>

      {/* CTA Button with enhanced styling */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.25 }}
        className="px-4 mb-8 md:mb-12"
      >
        <motion.div
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <Button
            onClick={onStart}
            size="lg"
            className="group relative w-full sm:w-auto h-14 sm:h-16 md:h-18 px-8 sm:px-10 md:px-12 text-base sm:text-lg md:text-xl font-bold overflow-hidden"
            style={{
              background: 'linear-gradient(135deg, #D4A853 0%, #E8B923 50%, #D4A853 100%)',
              boxShadow: '0 4px 30px rgba(212, 168, 83, 0.4), 0 0 60px rgba(212, 168, 83, 0.2)',
            }}
          >
            {/* Animated shine effect */}
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
              animate={{ x: ['-100%', '100%'] }}
              transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
            />
            <span className="relative flex items-center text-black">
              <Zap className="mr-2 h-5 w-5 md:h-6 md:w-6" />
              Start Free Assessment
              <ArrowRight className="ml-2 h-5 w-5 md:h-6 md:w-6 group-hover:translate-x-1 transition-transform" />
            </span>
          </Button>
        </motion.div>
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-xs text-muted-foreground/60 mt-3"
        >
          No credit card required • Takes only 2 minutes
        </motion.p>
      </motion.div>

      {/* Benefits row with keyword-rich labels */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="flex justify-center gap-4 sm:gap-6 md:gap-8 mb-6 md:mb-10 px-2"
        role="list"
        aria-label="Assessment benefits"
      >
        {benefits.map((benefit, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 + index * 0.1 }}
            whileHover={{ scale: 1.05, y: -2 }}
            className="flex flex-col items-center gap-2 p-3 md:p-4 rounded-xl bg-white/[0.02] border border-white/[0.06] backdrop-blur-sm transition-colors hover:border-primary/30 hover:bg-white/[0.04]"
            role="listitem"
          >
            <div className="p-2 md:p-2.5 rounded-full bg-gradient-to-br from-primary/20 to-amber-500/10 border border-primary/20">
              <benefit.icon className="w-4 h-4 md:w-5 md:h-5 text-primary" aria-hidden="true" />
            </div>
            <span className="text-xs md:text-sm font-semibold text-foreground">
              {benefit.text}
            </span>
          </motion.div>
        ))}
      </motion.div>

      {/* Trust indicators with enhanced styling */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className="pt-5 md:pt-8 border-t border-white/[0.06] mx-4"
      >
        <p className="text-xs md:text-sm text-muted-foreground/60 mb-3 md:mb-4 uppercase tracking-wider">
          Trusted & Recognized By
        </p>
        <div className="flex items-center justify-center gap-6 md:gap-10">
          <motion.div 
            className="flex items-center gap-2 text-foreground/70"
            whileHover={{ scale: 1.05 }}
          >
            <div className="p-1.5 rounded bg-blue-500/10">
              <svg className="w-5 h-5 md:w-6 md:h-6 text-blue-400" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
              </svg>
            </div>
            <span className="text-xs md:text-sm font-medium">BBB Accredited</span>
          </motion.div>
          <motion.div 
            className="flex items-center gap-2 text-foreground/70"
            whileHover={{ scale: 1.05 }}
          >
            <div className="flex text-amber-400 text-sm md:text-base" aria-label="5 star rating">
              ★★★★★
            </div>
            <span className="text-xs md:text-sm font-medium">Google Reviews</span>
          </motion.div>
        </div>
      </motion.div>

      {/* Hidden SEO content for crawlers */}
      <div className="sr-only">
        <p>
          Solar Exit Partners helps homeowners get out of solar contracts, solar leases, and solar PPAs. 
          Our free solar contract exit assessment helps you understand your options for solar lease cancellation, 
          solar panel removal, and escaping unfair solar agreements. We specialize in helping customers exit 
          contracts with Sunrun, Vivint Solar, Tesla Solar, and other major solar providers.
        </p>
      </div>
    </motion.div>
  );
}
