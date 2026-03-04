/*
 * BENEFITS OVERVIEW: Shows benefits of working with Solar Exit Partners
 * Displayed after enrollment application before payment options
 */

import { motion } from 'framer-motion';
import { 
  CheckCircle2, 
  Shield, 
  Clock, 
  Users, 
  FileText, 
  DollarSign,
  Phone,
  Star,
  ArrowRight,
  Headphones
} from 'lucide-react';
import { Button } from '@/components/ui/button';

interface BenefitsOverviewProps {
  onContinue: () => void;
  onBack: () => void;
  onSpeakWithAgent: () => void;
}

const benefits = [
  {
    icon: Shield,
    title: 'Legal Protection',
    description: 'Our team of experts knows the laws and regulations that protect you from unfair solar contracts.',
  },
  {
    icon: DollarSign,
    title: 'No Upfront Costs',
    description: 'We work on your behalf with no money required upfront. Pay only when we successfully exit your contract.',
  },
  {
    icon: Clock,
    title: 'Fast Resolution',
    description: 'Most cases are resolved within 30-90 days, getting you out of your contract quickly.',
  },
  {
    icon: Users,
    title: 'Dedicated Case Manager',
    description: 'You\'ll have a personal case manager who handles everything and keeps you informed every step of the way.',
  },
  {
    icon: FileText,
    title: 'Contract Analysis',
    description: 'We thoroughly review your contract to identify violations, misrepresentations, and exit opportunities.',
  },
  {
    icon: Star,
    title: 'Proven Track Record',
    description: 'Thousands of homeowners have successfully exited their solar contracts with our help.',
  },
];

export function BenefitsOverview({ onContinue, onBack, onSpeakWithAgent }: BenefitsOverviewProps) {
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
          <CheckCircle2 className="w-8 h-8 text-primary" />
        </motion.div>
        <h2 
          className="text-2xl md:text-3xl font-semibold text-foreground mb-3"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Why Choose Solar Exit Partners?
        </h2>
        <p className="text-muted-foreground max-w-lg mx-auto">
          We've helped thousands of homeowners escape unfair solar contracts. Here's what you can expect when working with us.
        </p>
      </div>

      {/* Benefits Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        {benefits.map((benefit, index) => {
          const Icon = benefit.icon;
          return (
            <motion.div
              key={benefit.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * index }}
              className="bg-white/[0.02] border border-white/[0.05] rounded-xl p-4 hover:border-primary/30 transition-colors"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Icon className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground mb-1">{benefit.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{benefit.description}</p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Testimonial */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="bg-gradient-to-br from-primary/10 to-transparent border border-primary/20 rounded-xl p-5 mb-8"
      >
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0">
            <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
              <span className="text-lg font-bold text-primary">JM</span>
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1 mb-2">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-primary text-primary" />
              ))}
            </div>
            <p className="text-foreground italic mb-2">
              "Solar Exit Partners saved me from a 25-year contract that was costing me more than my old electric bill. They handled everything professionally and got me out in just 6 weeks!"
            </p>
            <p className="text-sm text-muted-foreground">— Jennifer M., California</p>
          </div>
        </div>
      </motion.div>

      {/* CTA Buttons */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="space-y-4"
      >
        <Button
          onClick={onContinue}
          className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-6 text-lg group"
        >
          Continue to Payment Options
          <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
        </Button>

        <Button
          onClick={onSpeakWithAgent}
          variant="outline"
          className="w-full border-primary/50 text-foreground hover:bg-primary/10 py-5"
        >
          <Headphones className="w-5 h-5 mr-2" />
          Speak with a Live Agent
        </Button>

        <p className="text-center text-sm text-muted-foreground">
          <Phone className="w-4 h-4 inline mr-1" />
          Or call us directly: <a href="tel:+18889183519" className="text-primary hover:underline">(888) 918-3519</a>
        </p>
      </motion.div>
    </motion.div>
  );
}
