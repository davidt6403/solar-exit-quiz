/*
 * PERSONALIZED RESULTS: Dynamic completion screen based on lead score
 * Shows different messaging based on quiz answers and calculated priority
 * Includes option to proceed with enrollment application
 */

import { motion } from 'framer-motion';
import { useQuiz } from '@/contexts/QuizContext';
import { calculateLeadScore, getPriorityBadgeStyle } from '@/lib/leadScoring';
import { getTrafficSourceLabel } from '@/lib/utmTracking';
import { 
  CheckCircle2, 
  Phone, 
  Mail, 
  ExternalLink,
  Shield,
  Clock,
  Star,
  ArrowRight,
  FileText,
  Sparkles
} from 'lucide-react';
import { Button } from '@/components/ui/button';

interface PersonalizedResultsProps {
  onStartEnrollment?: () => void;
}

export function PersonalizedResults({ onStartEnrollment }: PersonalizedResultsProps) {
  const { state } = useQuiz();
  const leadScore = calculateLeadScore(state.answers);
  const priorityStyle = getPriorityBadgeStyle(leadScore.priority);
  const trafficSource = getTrafficSourceLabel();

  const hasAppointment = state.appointmentDate && state.appointmentTime;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className="w-full max-w-2xl mx-auto text-center"
    >
      {/* Success Icon with Priority Badge */}
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
        className="relative inline-block mb-6"
      >
        <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center">
          <CheckCircle2 className="w-10 h-10 text-primary" />
        </div>
        {leadScore.priority === 'high' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="absolute -top-2 -right-2"
          >
            <div className="bg-green-500 text-white text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1">
              <Star className="w-3 h-3" />
              PRIORITY
            </div>
          </motion.div>
        )}
      </motion.div>

      {/* Priority Badge */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="mb-4"
      >
        <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-full ${priorityStyle.bgColor} ${priorityStyle.textColor} text-sm font-medium`}>
          <Shield className="w-4 h-4" />
          {priorityStyle.label}
        </span>
      </motion.div>

      {/* Personalized Headline */}
      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="text-3xl md:text-4xl font-semibold mb-4 text-foreground"
        style={{ fontFamily: 'var(--font-display)' }}
      >
        {leadScore.headline}
      </motion.h2>

      {/* Personalized Subheadline */}
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="text-lg text-muted-foreground mb-8 max-w-xl mx-auto leading-relaxed"
      >
        {leadScore.subheadline}
      </motion.p>

      {/* Appointment Confirmation (if scheduled) */}
      {hasAppointment && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-primary/10 border border-primary/30 rounded-xl p-6 mb-8"
        >
          <div className="flex items-center justify-center gap-2 text-primary mb-2">
            <Clock className="w-5 h-5" />
            <span className="font-semibold">Appointment Confirmed</span>
          </div>
          <p className="text-foreground">
            {new Date(state.appointmentDate!).toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            })} at {state.appointmentTime}
          </p>
          <p className="text-sm text-muted-foreground mt-2">
            You'll receive a confirmation email with call-in details
          </p>
        </motion.div>
      )}

      {/* Enrollment CTA - Primary Action */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.65 }}
        className="bg-gradient-to-br from-primary/20 via-primary/10 to-transparent border border-primary/30 rounded-xl p-6 mb-8 relative overflow-hidden"
      >
        {/* Decorative sparkle */}
        <div className="absolute top-2 right-2">
          <Sparkles className="w-5 h-5 text-primary/50" />
        </div>
        
        <div className="flex items-center justify-center gap-2 text-primary mb-3">
          <FileText className="w-5 h-5" />
          <span className="font-semibold">Ready to Get Started?</span>
        </div>
        
        <p className="text-foreground mb-4">
          Complete your enrollment application online and fast-track your case review
        </p>
        
        <Button
          onClick={onStartEnrollment}
          className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold px-8 py-3 h-auto text-base group"
        >
          <FileText className="w-5 h-5 mr-2" />
          Complete Enrollment Application
          <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
        </Button>
        
        <p className="text-xs text-muted-foreground mt-3">
          Takes about 5 minutes • No payment required
        </p>
      </motion.div>

      {/* What Happens Next */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="bg-card/50 border border-border rounded-xl p-6 mb-8"
      >
        <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center justify-center gap-2">
          <ArrowRight className="w-5 h-5 text-primary" />
          What Happens Next
        </h3>
        <div className="space-y-3 text-left max-w-md mx-auto">
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5">
              <span className="text-primary text-sm font-bold">1</span>
            </div>
            <p className="text-muted-foreground">
              {leadScore.priority === 'high' 
                ? "A senior consultant will review your case within 24 hours"
                : "Our team will review your information within 1-2 business days"}
            </p>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5">
              <span className="text-primary text-sm font-bold">2</span>
            </div>
            <p className="text-muted-foreground">
              We'll contact you to discuss your specific situation and options
            </p>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5">
              <span className="text-primary text-sm font-bold">3</span>
            </div>
            <p className="text-muted-foreground">
              Receive a personalized exit strategy at no cost or obligation
            </p>
          </div>
        </div>
      </motion.div>

      {/* Call to Action */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="text-primary font-medium mb-8"
      >
        {leadScore.callToAction}
      </motion.p>

      {/* Contact Information */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.9 }}
        className="bg-card border border-border rounded-xl p-6"
      >
        <h3 className="text-lg font-semibold text-foreground mb-4">
          Questions? Reach Out Anytime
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
            <ExternalLink className="w-4 h-4 mr-2" />
            Visit Our Website
          </Button>
        </div>
      </motion.div>

      {/* Trust Indicators */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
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

      {/* Debug info (hidden in production, visible for testing) */}
      {process.env.NODE_ENV === 'development' && (
        <div className="mt-8 p-4 bg-muted/20 rounded-lg text-left text-xs text-muted-foreground">
          <p><strong>Debug Info:</strong></p>
          <p>Score: {leadScore.score}/{leadScore.maxScore} ({Math.round((leadScore.score/leadScore.maxScore)*100)}%)</p>
          <p>Priority: {leadScore.priority}</p>
          <p>Urgency: {leadScore.urgencyLevel}</p>
          <p>Traffic Source: {trafficSource}</p>
        </div>
      )}
    </motion.div>
  );
}
