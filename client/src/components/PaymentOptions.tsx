/*
 * PAYMENT OPTIONS: Allows client to choose between paying in full or payment plan
 * If payment plan is selected, redirects to credit application
 */

import { motion } from 'framer-motion';
import { 
  CreditCard, 
  Calendar, 
  CheckCircle2, 
  Shield, 
  Phone,
  Headphones,
  ArrowRight,
  Sparkles
} from 'lucide-react';
import { Button } from '@/components/ui/button';

interface PaymentOptionsProps {
  onSelectFullPayment: () => void;
  onSelectPaymentPlan: () => void;
  onSpeakWithAgent: () => void;
}

export function PaymentOptions({ 
  onSelectFullPayment, 
  onSelectPaymentPlan, 
  onSpeakWithAgent 
}: PaymentOptionsProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="w-full max-w-2xl mx-auto px-2"
    >
      {/* Header */}
      <div className="text-center mb-8">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
          className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4"
        >
          <CreditCard className="w-8 h-8 text-primary" />
        </motion.div>
        <h2 
          className="text-2xl md:text-3xl font-semibold text-foreground mb-3"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Choose Your Payment Option
        </h2>
        <p className="text-muted-foreground max-w-lg mx-auto">
          Select the payment method that works best for you. Both options include our full-service contract exit assistance.
        </p>
      </div>

      {/* Payment Options */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        {/* Pay in Full Option */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="relative bg-white/[0.02] border border-white/[0.08] rounded-2xl p-6 hover:border-primary/50 transition-all cursor-pointer group"
          onClick={onSelectFullPayment}
        >
          <div className="absolute top-3 right-3">
            <span className="bg-green-500/20 text-green-400 text-xs font-medium px-2 py-1 rounded-full">
              Save 10%
            </span>
          </div>
          
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
            <CreditCard className="w-6 h-6 text-primary" />
          </div>
          
          <h3 className="text-xl font-semibold text-foreground mb-2">Pay in Full</h3>
          <p className="text-muted-foreground text-sm mb-4">
            One-time payment with a 10% discount. Get started immediately with priority processing.
          </p>
          
          <ul className="space-y-2 mb-6">
            <li className="flex items-center gap-2 text-sm text-muted-foreground">
              <CheckCircle2 className="w-4 h-4 text-green-500" />
              <span>10% discount applied</span>
            </li>
            <li className="flex items-center gap-2 text-sm text-muted-foreground">
              <CheckCircle2 className="w-4 h-4 text-green-500" />
              <span>Priority case processing</span>
            </li>
            <li className="flex items-center gap-2 text-sm text-muted-foreground">
              <CheckCircle2 className="w-4 h-4 text-green-500" />
              <span>Dedicated senior consultant</span>
            </li>
          </ul>
          
          <Button
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground group-hover:shadow-lg transition-all"
          >
            Select Pay in Full
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </motion.div>

        {/* Payment Plan Option */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="relative bg-white/[0.02] border border-white/[0.08] rounded-2xl p-6 hover:border-primary/50 transition-all cursor-pointer group"
          onClick={onSelectPaymentPlan}
        >
          <div className="absolute top-3 right-3">
            <span className="bg-primary/20 text-primary text-xs font-medium px-2 py-1 rounded-full flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              Popular
            </span>
          </div>
          
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
            <Calendar className="w-6 h-6 text-primary" />
          </div>
          
          <h3 className="text-xl font-semibold text-foreground mb-2">Payment Plan</h3>
          <p className="text-muted-foreground text-sm mb-4">
            Spread your payments over time with our flexible financing options. Quick approval process.
          </p>
          
          <ul className="space-y-2 mb-6">
            <li className="flex items-center gap-2 text-sm text-muted-foreground">
              <CheckCircle2 className="w-4 h-4 text-primary" />
              <span>Low monthly payments</span>
            </li>
            <li className="flex items-center gap-2 text-sm text-muted-foreground">
              <CheckCircle2 className="w-4 h-4 text-primary" />
              <span>Quick credit approval</span>
            </li>
            <li className="flex items-center gap-2 text-sm text-muted-foreground">
              <CheckCircle2 className="w-4 h-4 text-primary" />
              <span>No prepayment penalties</span>
            </li>
          </ul>
          
          <Button
            variant="outline"
            className="w-full border-primary/50 text-foreground hover:bg-primary/10 group-hover:border-primary transition-all"
          >
            Select Payment Plan
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </motion.div>
      </div>

      {/* Trust indicators */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="flex items-center justify-center gap-6 mb-6 text-sm text-muted-foreground"
      >
        <span className="flex items-center gap-1">
          <Shield className="w-4 h-4" />
          Secure Payment
        </span>
        <span className="flex items-center gap-1">
          <CheckCircle2 className="w-4 h-4" />
          Money-Back Guarantee
        </span>
      </motion.div>

      {/* Speak with Agent */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="text-center space-y-3"
      >
        <Button
          onClick={onSpeakWithAgent}
          variant="ghost"
          className="text-muted-foreground hover:text-foreground"
        >
          <Headphones className="w-5 h-5 mr-2" />
          Need help deciding? Speak with a Live Agent
        </Button>

        <p className="text-sm text-muted-foreground">
          <Phone className="w-4 h-4 inline mr-1" />
          Call us: <a href="tel:+18889183519" className="text-primary hover:underline">(888) 918-3519</a>
        </p>
      </motion.div>
    </motion.div>
  );
}
