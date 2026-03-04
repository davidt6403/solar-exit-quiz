/*
 * COMPLETION SCREEN: Success message after quiz completion
 * Shows confirmation and next steps
 */

import { motion } from 'framer-motion';
import { useQuiz } from '@/contexts/QuizContext';
import { CheckCircle2, Phone, Mail, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function CompletionScreen() {
  const { state, resetQuiz } = useQuiz();

  const hasAppointment = state.appointmentDate && state.appointmentTime;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className="w-full max-w-2xl mx-auto text-center"
    >
      {/* Success icon */}
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.5, delay: 0.2, type: 'spring' }}
        className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-primary/10 mb-6"
      >
        <CheckCircle2 className="w-12 h-12 text-primary" />
      </motion.div>

      {/* Heading */}
      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.3 }}
        className="text-3xl md:text-4xl font-semibold mb-4 text-foreground"
        style={{ fontFamily: 'var(--font-display)' }}
      >
        {hasAppointment ? "You're All Set!" : 'Thank You!'}
      </motion.h2>

      {/* Message */}
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.4 }}
        className="text-lg text-muted-foreground mb-8 max-w-md mx-auto"
      >
        {hasAppointment
          ? 'Your consultation has been scheduled. We look forward to helping you break free from your solar contract.'
          : "We've received your information and will be in touch shortly to discuss your options."}
      </motion.p>

      {/* Appointment details */}
      {hasAppointment && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.5 }}
          className="bg-card border border-border rounded-xl p-6 mb-8"
        >
          <div className="flex items-center justify-center gap-2 mb-4">
            <Calendar className="w-5 h-5 text-primary" />
            <h3 className="text-lg font-semibold text-foreground">
              Your Appointment
            </h3>
          </div>
          <div className="text-2xl font-semibold text-gold-gradient mb-2">
            {new Date(state.appointmentDate!).toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            })}
          </div>
          <div className="text-xl text-foreground">{state.appointmentTime}</div>
        </motion.div>
      )}

      {/* Contact info */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.6 }}
        className="bg-card border border-border rounded-xl p-6 mb-8"
      >
        <h3 className="text-lg font-semibold text-foreground mb-4">
          Questions? Reach Out Anytime
        </h3>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
          <a
            href="tel:8889183519"
            className="flex items-center gap-2 text-primary hover:text-primary/80 transition-colors"
          >
            <Phone className="w-5 h-5" />
            <span className="font-medium">(888) 918-3519</span>
          </a>
          <a
            href="mailto:info@solarexitpartners.com"
            className="flex items-center gap-2 text-primary hover:text-primary/80 transition-colors"
          >
            <Mail className="w-5 h-5" />
            <span className="font-medium">info@solarexitpartners.com</span>
          </a>
        </div>
      </motion.div>

      {/* CTA */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.7 }}
      >
        <Button
          onClick={() => window.open('https://solarexitpartners.com', '_blank')}
          variant="outline"
          className="border-primary text-primary hover:bg-primary/10"
        >
          Visit Our Website
        </Button>
      </motion.div>
    </motion.div>
  );
}
