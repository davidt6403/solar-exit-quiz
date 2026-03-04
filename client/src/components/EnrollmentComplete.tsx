/*
 * ENROLLMENT COMPLETE: Success screen after enrollment application submission
 * Shows confirmation and next steps for the enrollment process
 */

import { motion } from 'framer-motion';
import { useQuiz } from '@/contexts/QuizContext';
import { 
  CheckCircle2, 
  Phone, 
  Mail, 
  FileText,
  Calendar,
  Shield,
  Star,
  ArrowRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';

export function EnrollmentComplete() {
  const { state } = useQuiz();

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className="w-full max-w-2xl mx-auto text-center"
    >
      {/* Success Icon */}
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
        className="relative inline-block mb-6"
      >
        <div className="w-24 h-24 rounded-full bg-green-500/20 flex items-center justify-center">
          <CheckCircle2 className="w-12 h-12 text-green-500" />
        </div>
        <motion.div
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5 }}
          className="absolute -top-1 -right-1"
        >
          <div className="bg-primary text-primary-foreground text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1">
            <FileText className="w-3 h-3" />
            ENROLLED
          </div>
        </motion.div>
      </motion.div>

      {/* Headline */}
      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="text-3xl md:text-4xl font-semibold mb-4 text-foreground"
        style={{ fontFamily: 'var(--font-display)' }}
      >
        Application Submitted Successfully!
      </motion.h2>

      {/* Subheadline */}
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="text-lg text-muted-foreground mb-8 max-w-xl mx-auto leading-relaxed"
      >
        Thank you for completing your enrollment application. Our team will review your case and contact you within 24-48 hours.
      </motion.p>

      {/* Confirmation Box */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-green-500/10 border border-green-500/30 rounded-xl p-6 mb-8"
      >
        <div className="flex items-center justify-center gap-2 text-green-500 mb-3">
          <CheckCircle2 className="w-5 h-5" />
          <span className="font-semibold">Enrollment Confirmed</span>
        </div>
        <p className="text-foreground">
          A confirmation email has been sent to <span className="font-medium text-primary">{state.contactInfo?.email}</span>
        </p>
        <p className="text-sm text-muted-foreground mt-2">
          Please check your inbox (and spam folder) for important next steps
        </p>
      </motion.div>

      {/* What Happens Next */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="bg-card/50 border border-border rounded-xl p-6 mb-8"
      >
        <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center justify-center gap-2">
          <ArrowRight className="w-5 h-5 text-primary" />
          What Happens Next
        </h3>
        <div className="space-y-4 text-left max-w-md mx-auto">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
              <span className="text-primary font-bold">1</span>
            </div>
            <div>
              <p className="font-medium text-foreground">Case Review</p>
              <p className="text-sm text-muted-foreground">Our team will review your application and solar contract details</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
              <span className="text-primary font-bold">2</span>
            </div>
            <div>
              <p className="font-medium text-foreground">Intake Call</p>
              <p className="text-sm text-muted-foreground">A case manager will call you to discuss your situation and options</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
              <span className="text-primary font-bold">3</span>
            </div>
            <div>
              <p className="font-medium text-foreground">Exit Strategy</p>
              <p className="text-sm text-muted-foreground">Receive a personalized plan to exit your solar contract</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Contact Information */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="bg-card border border-border rounded-xl p-6"
      >
        <h3 className="text-lg font-semibold text-foreground mb-4">
          Questions? We're Here to Help
        </h3>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <a
            href="tel:+18889183519"
            className="flex items-center gap-2 text-primary hover:text-primary/80 transition-colors"
          >
            <Phone className="w-5 h-5" />
            <span>(888) 918-3519</span>
          </a>
          <span className="hidden sm:block text-border">|</span>
          <a
            href="mailto:info@solarexitpartners.com"
            className="flex items-center gap-2 text-primary hover:text-primary/80 transition-colors"
          >
            <Mail className="w-5 h-5" />
            <span>info@solarexitpartners.com</span>
          </a>
        </div>

        <div className="mt-6">
          <Button
            onClick={() => window.open('https://solarexitpartners.com', '_blank')}
            variant="outline"
            className="border-primary/50 text-foreground hover:bg-primary/10"
          >
            Visit Our Website
          </Button>
        </div>
      </motion.div>

      {/* Trust Indicators */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="mt-8 flex items-center justify-center gap-6 text-sm text-muted-foreground"
      >
        <span className="flex items-center gap-1">
          <Shield className="w-4 h-4" />
          100% Confidential
        </span>
        <span className="flex items-center gap-1">
          <Star className="w-4 h-4" />
          BBB Accredited
        </span>
      </motion.div>
    </motion.div>
  );
}
