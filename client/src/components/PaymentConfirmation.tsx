/*
 * PAYMENT CONFIRMATION: Confirmation screen after selecting full payment
 * Shows next steps and what to expect
 */

import { motion } from 'framer-motion';
import { useQuiz } from '@/contexts/QuizContext';
import { 
  CheckCircle2, 
  Phone, 
  Mail, 
  Calendar,
  Shield,
  Star,
  ArrowRight,
  Headphones,
  CreditCard
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getUTMDataForPayload } from '@/lib/utmTracking';
import { WEBHOOK_URL } from '@/lib/quizData';
import { useEffect } from 'react';

interface PaymentConfirmationProps {
  paymentType: 'full' | 'plan';
  onSpeakWithAgent: () => void;
}

export function PaymentConfirmation({ paymentType, onSpeakWithAgent }: PaymentConfirmationProps) {
  const { state } = useQuiz();

  // Send confirmation to webhook
  useEffect(() => {
    const sendConfirmation = async () => {
      const { traffic_source, device_info } = getUTMDataForPayload();

      const payload = {
        lead_id: state.leadId || `SEP-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        timestamp: new Date().toISOString(),
        source: 'solar_exit_quiz',
        type: 'payment_selection',
        
        contact: state.contactInfo ? {
          first_name: state.contactInfo.firstName,
          last_name: state.contactInfo.lastName,
          email: state.contactInfo.email,
          phone: state.contactInfo.phone,
        } : null,
        
        payment_selection: {
          type: paymentType,
          selected_at: new Date().toISOString(),
        },
        
        traffic_source,
        device_info,
        
        status: paymentType === 'full' ? 'full_payment_selected' : 'payment_plan_approved',
        
        automation_flags: {
          send_payment_instructions: true,
          assign_case_manager: true,
          schedule_intake_call: true,
          priority_processing: paymentType === 'full',
        },
      };

      try {
        await fetch(WEBHOOK_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          mode: 'no-cors',
          body: JSON.stringify(payload),
        });
      } catch (error) {
        console.error('Error sending payment confirmation:', error);
      }
    };

    sendConfirmation();
  }, [paymentType, state]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className="w-full max-w-2xl mx-auto text-center px-2"
    >
      {/* Success Icon */}
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
        className="relative inline-block mb-6"
      >
        <div className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center">
          <CheckCircle2 className="w-10 h-10 text-green-500" />
        </div>
        <motion.div
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5 }}
          className="absolute -top-1 -right-1"
        >
          <div className="bg-primary text-primary-foreground text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1">
            <CreditCard className="w-3 h-3" />
            {paymentType === 'full' ? 'PRIORITY' : 'APPROVED'}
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
        {paymentType === 'full' 
          ? "You're All Set!" 
          : "Payment Plan Approved!"}
      </motion.h2>

      {/* Subheadline */}
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="text-lg text-muted-foreground mb-8 max-w-xl mx-auto leading-relaxed"
      >
        {paymentType === 'full'
          ? "Thank you for choosing to pay in full. Your case has been marked as priority and a senior consultant will be assigned to you."
          : "Your payment plan has been approved. You'll receive the financing details via email shortly."}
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
          <span className="font-semibold">
            {paymentType === 'full' ? 'Priority Processing Activated' : 'Financing Confirmed'}
          </span>
        </div>
        <p className="text-foreground">
          A confirmation email has been sent to <span className="font-medium text-primary">{state.contactInfo?.email}</span>
        </p>
        {paymentType === 'full' && (
          <p className="text-sm text-muted-foreground mt-2">
            Your 10% discount has been applied
          </p>
        )}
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
              <p className="font-medium text-foreground">Payment Instructions</p>
              <p className="text-sm text-muted-foreground">
                {paymentType === 'full'
                  ? "You'll receive an email with secure payment instructions within the hour"
                  : "Your first payment details will be sent to your email"}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
              <span className="text-primary font-bold">2</span>
            </div>
            <div>
              <p className="font-medium text-foreground">Case Manager Assignment</p>
              <p className="text-sm text-muted-foreground">A dedicated case manager will be assigned and will call you within 24 hours</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
              <span className="text-primary font-bold">3</span>
            </div>
            <div>
              <p className="font-medium text-foreground">Contract Review</p>
              <p className="text-sm text-muted-foreground">We'll begin analyzing your solar contract and developing your exit strategy</p>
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
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-4">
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

        <Button
          onClick={onSpeakWithAgent}
          variant="outline"
          className="border-primary/50 text-foreground hover:bg-primary/10"
        >
          <Headphones className="w-4 h-4 mr-2" />
          Speak with a Live Agent
        </Button>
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
