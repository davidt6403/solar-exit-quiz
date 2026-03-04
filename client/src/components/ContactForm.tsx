/*
 * CONTACT FORM: Collects lead information with consent checkbox
 * Enhanced with premium visual design and smooth animations
 * Sends data to webhook immediately upon submission with UTM tracking
 */

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuiz, ContactInfo } from '@/contexts/QuizContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Loader2, ArrowRight, User, Mail, Phone, Building2, Shield } from 'lucide-react';
import { getUTMDataForPayload, captureRequestId, firePostbackPixel } from '@/lib/utmTracking';
import { calculateLeadScore } from '@/lib/leadScoring';

export function ContactForm() {
  const { setContactInfo, nextStep, state } = useQuiz();
  const [formData, setFormData] = useState<ContactInfo>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    solarCompanyOther: '',
  });
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const showOtherCompanyField = state.answers.solar_company === 'other';

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.firstName.trim()) {
      newErrors.firstName = 'First name is required';
    }
    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    }
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }
    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^[\d\s\-\(\)\+]{10,}$/.test(formData.phone.replace(/\s/g, ''))) {
      newErrors.phone = 'Please enter a valid phone number';
    }
    if (!consent) {
      newErrors.consent = 'You must agree to continue';
    }
    if (showOtherCompanyField && !formData.solarCompanyOther?.trim()) {
      newErrors.solarCompanyOther = 'Please specify your solar company';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsSubmitting(true);

    // Save contact info to context
    setContactInfo(formData);

    // Get UTM tracking data
    const { traffic_source, device_info } = getUTMDataForPayload();

    // Get request_id for postback tracking
    const requestId = captureRequestId();

    // Calculate lead score for prioritization
    const leadScore = calculateLeadScore(state.answers);

    // Submit lead to webhook immediately (using formData directly since state update is async)
    const leadId = `SEP-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const payload = {
      lead_id: leadId,
      timestamp: new Date().toISOString(),
      source: 'solar_exit_quiz',
      
      // Contact information for SMS/email confirmations
      contact: {
        first_name: formData.firstName,
        last_name: formData.lastName,
        full_name: `${formData.firstName} ${formData.lastName}`,
        email: formData.email,
        phone: formData.phone,
        phone_formatted: formatPhoneForSMS(formData.phone),
      },
      
      // Quiz answers
      quiz_answers: state.answers,
      solar_company: state.answers.solar_company === 'other' 
        ? formData.solarCompanyOther 
        : state.answers.solar_company,
      
      // Lead scoring for prioritization
      lead_score: {
        priority: leadScore.priority,
        score: leadScore.score,
        max_score: leadScore.maxScore,
        score_percentage: Math.round((leadScore.score / leadScore.maxScore) * 100),
        qualification_level: leadScore.qualificationLevel,
        urgency_level: leadScore.urgencyLevel,
        estimated_value: leadScore.estimatedValue,
      },
      
      // UTM tracking for attribution
      traffic_source,
      device_info,
      
      // Appointment (null initially, updated if scheduled)
      appointment: null,
      
      // Status for workflow automation
      status: 'new_lead',
      
      // Postback tracking
      request_id: requestId || null,
      
      // Flags for Zapier automation
      automation_flags: {
        send_sms_confirmation: true,
        send_email_confirmation: true,
        priority_follow_up: leadScore.priority === 'high',
        assign_to_senior_consultant: leadScore.priority === 'high' && leadScore.urgencyLevel === 'immediate',
      },
      
      // Email forwarding - all inquiries go to this email
      forward_to_email: 'josephh@republicfinancialservices.com',
      notification_emails: ['josephh@republicfinancialservices.com'],
      
      // Personalized messaging for follow-up templates
      personalized_messaging: {
        headline: leadScore.headline,
        subheadline: leadScore.subheadline,
        call_to_action: leadScore.callToAction,
      },
    };

    try {
      await fetch('https://hooks.zapier.com/hooks/catch/13718219/uq5u2jp/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        mode: 'no-cors',
        body: JSON.stringify(payload),
      });

      // Fire postback pixel after successful submission
      if (requestId) {
        firePostbackPixel(requestId);
      }
    } catch (error) {
      console.error('Error submitting lead:', error);
    }

    setIsSubmitting(false);

    // Advance to scheduling step
    nextStep();
  };

  const handleChange = (field: keyof ContactInfo, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.4 }}
      className="w-full max-w-xl mx-auto px-2"
    >
      {/* Header */}
      <div className="text-center mb-6 md:mb-8">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="inline-flex items-center justify-center w-12 h-12 md:w-14 md:h-14 rounded-full bg-primary/10 mb-4"
        >
          <User className="w-6 h-6 md:w-7 md:h-7 text-primary" />
        </motion.div>
        <h2
          className="text-2xl sm:text-3xl md:text-4xl font-semibold mb-2 md:mb-3 text-foreground"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Almost There!
        </h2>
        <p className="text-sm md:text-lg text-muted-foreground">
          Enter your information to receive your personalized assessment
        </p>
      </div>

      {/* Form Card */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white/[0.02] border border-white/[0.05] rounded-2xl p-4 md:p-6 backdrop-blur-sm"
      >
        <form onSubmit={handleSubmit} className="space-y-4 md:space-y-5">
          {/* Name row */}
          <div className="grid grid-cols-2 gap-3 md:gap-4">
            <div className="space-y-1.5 md:space-y-2">
              <Label htmlFor="firstName" className="text-foreground text-sm flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-muted-foreground" />
                First Name
              </Label>
              <Input
                id="firstName"
                type="text"
                placeholder="John"
                value={formData.firstName}
                onChange={(e) => handleChange('firstName', e.target.value)}
                className={`bg-white/[0.03] border-white/[0.08] text-foreground placeholder:text-muted-foreground/50 focus:border-primary/50 focus:ring-primary/20 h-11 md:h-12 ${
                  errors.firstName ? 'border-destructive' : ''
                }`}
              />
              {errors.firstName && (
                <p className="text-xs text-destructive">{errors.firstName}</p>
              )}
            </div>
            <div className="space-y-1.5 md:space-y-2">
              <Label htmlFor="lastName" className="text-foreground text-sm">
                Last Name
              </Label>
              <Input
                id="lastName"
                type="text"
                placeholder="Smith"
                value={formData.lastName}
                onChange={(e) => handleChange('lastName', e.target.value)}
                className={`bg-white/[0.03] border-white/[0.08] text-foreground placeholder:text-muted-foreground/50 focus:border-primary/50 focus:ring-primary/20 h-11 md:h-12 ${
                  errors.lastName ? 'border-destructive' : ''
                }`}
              />
              {errors.lastName && (
                <p className="text-xs text-destructive">{errors.lastName}</p>
              )}
            </div>
          </div>

          {/* Email */}
          <div className="space-y-1.5 md:space-y-2">
            <Label htmlFor="email" className="text-foreground text-sm flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-muted-foreground" />
              Email Address
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="john@example.com"
              value={formData.email}
              onChange={(e) => handleChange('email', e.target.value)}
              className={`bg-white/[0.03] border-white/[0.08] text-foreground placeholder:text-muted-foreground/50 focus:border-primary/50 focus:ring-primary/20 h-11 md:h-12 ${
                errors.email ? 'border-destructive' : ''
              }`}
            />
            {errors.email && (
              <p className="text-xs text-destructive">{errors.email}</p>
            )}
          </div>

          {/* Phone */}
          <div className="space-y-1.5 md:space-y-2">
            <Label htmlFor="phone" className="text-foreground text-sm flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-muted-foreground" />
              Phone Number
            </Label>
            <Input
              id="phone"
              type="tel"
              placeholder="(555) 123-4567"
              value={formData.phone}
              onChange={(e) => handleChange('phone', e.target.value)}
              className={`bg-white/[0.03] border-white/[0.08] text-foreground placeholder:text-muted-foreground/50 focus:border-primary/50 focus:ring-primary/20 h-11 md:h-12 ${
                errors.phone ? 'border-destructive' : ''
              }`}
            />
            {errors.phone && (
              <p className="text-xs text-destructive">{errors.phone}</p>
            )}
          </div>

          {/* Other solar company field */}
          {showOtherCompanyField && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="space-y-1.5 md:space-y-2"
            >
              <Label htmlFor="solarCompanyOther" className="text-foreground text-sm flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-muted-foreground" />
                Solar Company Name
              </Label>
              <Input
                id="solarCompanyOther"
                type="text"
                placeholder="Enter your solar company name"
                value={formData.solarCompanyOther}
                onChange={(e) => handleChange('solarCompanyOther', e.target.value)}
                className={`bg-white/[0.03] border-white/[0.08] text-foreground placeholder:text-muted-foreground/50 focus:border-primary/50 focus:ring-primary/20 h-11 md:h-12 ${
                  errors.solarCompanyOther ? 'border-destructive' : ''
                }`}
              />
              {errors.solarCompanyOther && (
                <p className="text-xs text-destructive">{errors.solarCompanyOther}</p>
              )}
            </motion.div>
          )}

          {/* Consent checkbox */}
          <div className="space-y-2 pt-2">
            <div className="flex items-start space-x-3 p-3 rounded-lg bg-white/[0.02] border border-white/[0.05]">
              <Checkbox
                id="consent"
                checked={consent}
                onCheckedChange={(checked) => {
                  setConsent(checked as boolean);
                  if (errors.consent) {
                    setErrors(prev => ({ ...prev, consent: '' }));
                  }
                }}
                className="mt-0.5 border-white/20 data-[state=checked]:bg-primary data-[state=checked]:border-primary"
              />
              <Label
                htmlFor="consent"
                className="text-xs md:text-sm text-muted-foreground leading-relaxed cursor-pointer"
              >
                By submitting this form, I give my electronic signature and consent to be
                contacted at the telephone number and email address provided. Consent is
                not required as a condition of purchase.
              </Label>
            </div>
            {errors.consent && (
              <p className="text-xs text-destructive">{errors.consent}</p>
            )}
          </div>

          {/* Submit button */}
          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-12 md:h-14 text-base md:text-lg font-semibold bg-gradient-to-r from-primary to-amber-500 hover:from-primary/90 hover:to-amber-500/90 text-primary-foreground shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 transition-all duration-300"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                Continue to Schedule
                <ArrowRight className="ml-2 h-5 w-5" />
              </>
            )}
          </Button>

          {/* Security note */}
          <div className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground/60">
            <Shield className="w-3.5 h-3.5" />
            <span>Your information is secure and never shared</span>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}

/**
 * Format phone number for SMS sending (E.164 format)
 */
function formatPhoneForSMS(phone: string): string {
  // Remove all non-digit characters
  const digits = phone.replace(/\D/g, '');
  
  // If it's a 10-digit US number, add +1
  if (digits.length === 10) {
    return `+1${digits}`;
  }
  
  // If it already has country code
  if (digits.length === 11 && digits.startsWith('1')) {
    return `+${digits}`;
  }
  
  // Return with + prefix if not already formatted
  return digits.startsWith('+') ? digits : `+${digits}`;
}
