/*
 * APPOINTMENT SCHEDULER: Date and time selection for consultation
 * Updates the lead record with appointment information and UTM tracking
 */

import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useQuiz } from '@/contexts/QuizContext';
import { Button } from '@/components/ui/button';
import { Calendar, Clock, Loader2, CheckCircle2 } from 'lucide-react';
import { getUTMDataForPayload } from '@/lib/utmTracking';
import { calculateLeadScore } from '@/lib/leadScoring';

// Generate available dates (next 14 days, excluding weekends)
const generateAvailableDates = () => {
  const dates: Date[] = [];
  const today = new Date();
  let current = new Date(today);
  current.setDate(current.getDate() + 1); // Start from tomorrow

  while (dates.length < 10) {
    const dayOfWeek = current.getDay();
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      // Exclude weekends
      dates.push(new Date(current));
    }
    current.setDate(current.getDate() + 1);
  }

  return dates;
};

// Available time slots
const timeSlots = [
  '9:00 AM',
  '10:00 AM',
  '11:00 AM',
  '12:00 PM',
  '1:00 PM',
  '2:00 PM',
  '3:00 PM',
  '4:00 PM',
];

export function AppointmentScheduler() {
  const { state, setAppointment, nextStep } = useQuiz();
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const availableDates = useMemo(() => generateAvailableDates(), []);

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatDateForSubmit = (date: Date) => {
    return date.toISOString().split('T')[0];
  };

  const formatDateReadable = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const handleSchedule = async () => {
    if (!selectedDate || !selectedTime) return;

    setIsSubmitting(true);

    const appointmentDate = formatDateForSubmit(selectedDate);
    const appointmentTime = selectedTime;
    const appointmentDateReadable = formatDateReadable(selectedDate);

    // Save appointment to context
    setAppointment(appointmentDate, appointmentTime);

    // Get UTM tracking data
    const { traffic_source, device_info } = getUTMDataForPayload();

    // Calculate lead score
    const leadScore = calculateLeadScore(state.answers);

    // Format phone for SMS
    const phoneFormatted = state.contactInfo?.phone 
      ? formatPhoneForSMS(state.contactInfo.phone) 
      : '';

    // Update lead with appointment info directly (since state update is async)
    const payload = {
      lead_id: state.leadId || `SEP-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
      source: 'solar_exit_quiz',
      
      // Contact information for SMS/email confirmations
      contact: state.contactInfo ? {
        first_name: state.contactInfo.firstName,
        last_name: state.contactInfo.lastName,
        full_name: `${state.contactInfo.firstName} ${state.contactInfo.lastName}`,
        email: state.contactInfo.email,
        phone: state.contactInfo.phone,
        phone_formatted: phoneFormatted,
      } : null,
      
      // Quiz answers
      quiz_answers: state.answers,
      solar_company: state.answers.solar_company === 'other' 
        ? state.contactInfo?.solarCompanyOther 
        : state.answers.solar_company,
      
      // Appointment details for calendar and reminders
      appointment: {
        date: appointmentDate,
        date_readable: appointmentDateReadable,
        time: appointmentTime,
        datetime_string: `${appointmentDateReadable} at ${appointmentTime}`,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      },
      
      // Lead scoring
      lead_score: {
        priority: leadScore.priority,
        score: leadScore.score,
        max_score: leadScore.maxScore,
        score_percentage: Math.round((leadScore.score / leadScore.maxScore) * 100),
        qualification_level: leadScore.qualificationLevel,
        urgency_level: leadScore.urgencyLevel,
        estimated_value: leadScore.estimatedValue,
      },
      
      // UTM tracking
      traffic_source,
      device_info,
      
      // Status
      status: 'appointment_scheduled',
      
      // Automation flags for Zapier
      automation_flags: {
        send_sms_confirmation: true,
        send_email_confirmation: true,
        send_calendar_invite: true,
        send_reminder_24h: true,
        send_reminder_1h: true,
        priority_follow_up: leadScore.priority === 'high',
      },
      
      // Email forwarding - all inquiries go to this email
      forward_to_email: 'josephh@republicfinancialservices.com',
      notification_emails: ['josephh@republicfinancialservices.com'],
      
      // Personalized messaging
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
    } catch (error) {
      console.error('Error updating lead with appointment:', error);
    }

    setIsSubmitting(false);

    // Move to completion
    nextStep();
  };

  const handleSkip = () => {
    // Complete without scheduling
    nextStep();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.4 }}
      className="w-full max-w-2xl mx-auto"
    >
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
          <Calendar className="w-8 h-8 text-primary" />
        </div>
        <h2
          className="text-3xl md:text-4xl font-semibold mb-3 text-foreground"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Schedule Your Free Consultation
        </h2>
        <p className="text-muted-foreground text-lg">
          Pick a time that works best for you to speak with our expert team
        </p>
      </div>

      {/* Date selection */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-4">
          <Calendar className="w-5 h-5 text-primary" />
          <h3 className="text-lg font-semibold text-foreground">Select a Date</h3>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {availableDates.map((date, index) => {
            const isSelected =
              selectedDate?.toDateString() === date.toDateString();

            return (
              <motion.button
                key={date.toISOString()}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.2, delay: index * 0.05 }}
                onClick={() => setSelectedDate(date)}
                className={`
                  p-3 rounded-lg border text-center transition-all duration-300
                  ${isSelected
                    ? 'border-primary bg-primary/10 shadow-lg shadow-primary/20'
                    : 'border-border bg-card hover:border-primary/50'
                  }
                `}
              >
                <div
                  className={`text-sm font-medium ${
                    isSelected ? 'text-primary' : 'text-foreground'
                  }`}
                >
                  {formatDate(date)}
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Time selection */}
      {selectedDate && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          transition={{ duration: 0.3 }}
          className="mb-8"
        >
          <div className="flex items-center gap-2 mb-4">
            <Clock className="w-5 h-5 text-primary" />
            <h3 className="text-lg font-semibold text-foreground">Select a Time</h3>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {timeSlots.map((time, index) => {
              const isSelected = selectedTime === time;

              return (
                <motion.button
                  key={time}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.2, delay: index * 0.05 }}
                  onClick={() => setSelectedTime(time)}
                  className={`
                    p-3 rounded-lg border text-center transition-all duration-300
                    ${isSelected
                      ? 'border-primary bg-primary/10 shadow-lg shadow-primary/20'
                      : 'border-border bg-card hover:border-primary/50'
                    }
                  `}
                >
                  <div
                    className={`text-sm font-medium ${
                      isSelected ? 'text-primary' : 'text-foreground'
                    }`}
                  >
                    {time}
                  </div>
                </motion.button>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* Action buttons */}
      <div className="space-y-3">
        <Button
          onClick={handleSchedule}
          disabled={!selectedDate || !selectedTime || isSubmitting}
          className="w-full h-14 text-lg font-semibold bg-primary hover:bg-primary/90 text-primary-foreground disabled:opacity-50"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Scheduling...
            </>
          ) : (
            <>
              <CheckCircle2 className="mr-2 h-5 w-5" />
              Confirm Appointment
            </>
          )}
        </Button>

        <button
          onClick={handleSkip}
          className="w-full text-center text-muted-foreground hover:text-foreground transition-colors py-2"
        >
          Skip for now, I'll schedule later
        </button>
      </div>
    </motion.div>
  );
}

/**
 * Format phone number for SMS sending (E.164 format)
 */
function formatPhoneForSMS(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  
  if (digits.length === 10) {
    return `+1${digits}`;
  }
  
  if (digits.length === 11 && digits.startsWith('1')) {
    return `+${digits}`;
  }
  
  return digits.startsWith('+') ? digits : `+${digits}`;
}
