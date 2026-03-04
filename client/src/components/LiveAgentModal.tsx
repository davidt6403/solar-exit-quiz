/*
 * LIVE AGENT MODAL: Allows users to request a callback or call directly
 * Available at any point in the enrollment flow
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuiz } from '@/contexts/QuizContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  X, 
  Phone, 
  MessageSquare, 
  Clock, 
  CheckCircle2,
  Loader2,
  Headphones
} from 'lucide-react';
import { WEBHOOK_URL } from '@/lib/quizData';
import { getUTMDataForPayload } from '@/lib/utmTracking';

interface LiveAgentModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function LiveAgentModal({ isOpen, onClose }: LiveAgentModalProps) {
  const { state } = useQuiz();
  const [callbackPhone, setCallbackPhone] = useState(state.contactInfo?.phone || '');
  const [preferredTime, setPreferredTime] = useState('asap');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleRequestCallback = async () => {
    if (!callbackPhone.trim()) return;

    setIsSubmitting(true);

    const { traffic_source, device_info } = getUTMDataForPayload();

    const payload = {
      lead_id: state.leadId || `SEP-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
      source: 'solar_exit_quiz',
      type: 'callback_request',
      
      contact: state.contactInfo ? {
        first_name: state.contactInfo.firstName,
        last_name: state.contactInfo.lastName,
        email: state.contactInfo.email,
        phone: callbackPhone,
      } : {
        phone: callbackPhone,
      },
      
      callback_request: {
        phone: callbackPhone,
        preferred_time: preferredTime,
        requested_at: new Date().toISOString(),
      },
      
      traffic_source,
      device_info,
      
      status: 'callback_requested',
      
      automation_flags: {
        priority_callback: true,
        notify_sales_team: true,
        send_sms_confirmation: true,
      },
    };

    try {
      await fetch(WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        mode: 'no-cors',
        body: JSON.stringify(payload),
      });

      setIsSubmitting(false);
      setIsSubmitted(true);
    } catch (error) {
      console.error('Error requesting callback:', error);
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setIsSubmitted(false);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
      >
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          onClick={handleClose}
        />

        {/* Modal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-md bg-card border border-border rounded-2xl p-6 shadow-2xl"
        >
          {/* Close button */}
          <button
            onClick={handleClose}
            className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          {!isSubmitted ? (
            <>
              {/* Header */}
              <div className="text-center mb-6">
                <div className="w-14 h-14 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4">
                  <Headphones className="w-7 h-7 text-primary" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-2">
                  Speak with a Live Agent
                </h3>
                <p className="text-sm text-muted-foreground">
                  Get personalized help from our expert team
                </p>
              </div>

              {/* Call Now Option */}
              <a
                href="tel:+18889183519"
                className="flex items-center justify-between p-4 bg-primary/10 border border-primary/30 rounded-xl mb-4 hover:bg-primary/20 transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center">
                    <Phone className="w-5 h-5 text-primary-foreground" />
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">Call Now</p>
                    <p className="text-sm text-muted-foreground">(888) 918-3519</p>
                  </div>
                </div>
                <span className="text-primary text-sm font-medium group-hover:underline">
                  Tap to call
                </span>
              </a>

              {/* Divider */}
              <div className="flex items-center gap-3 my-4">
                <div className="flex-1 h-px bg-border" />
                <span className="text-sm text-muted-foreground">or</span>
                <div className="flex-1 h-px bg-border" />
              </div>

              {/* Request Callback */}
              <div className="space-y-4">
                <div>
                  <Label htmlFor="callbackPhone" className="text-foreground">Request a Callback</Label>
                  <Input
                    id="callbackPhone"
                    type="tel"
                    placeholder="Your phone number"
                    value={callbackPhone}
                    onChange={(e) => setCallbackPhone(e.target.value)}
                    className="bg-white/[0.03] border-white/[0.08] text-foreground mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="preferredTime" className="text-foreground">Preferred Time</Label>
                  <select
                    id="preferredTime"
                    value={preferredTime}
                    onChange={(e) => setPreferredTime(e.target.value)}
                    className="w-full h-10 px-3 rounded-md bg-white/[0.03] border border-white/[0.08] text-foreground mt-1"
                  >
                    <option value="asap">As soon as possible</option>
                    <option value="morning">Morning (9am - 12pm)</option>
                    <option value="afternoon">Afternoon (12pm - 5pm)</option>
                    <option value="evening">Evening (5pm - 8pm)</option>
                  </select>
                </div>

                <Button
                  onClick={handleRequestCallback}
                  disabled={!callbackPhone.trim() || isSubmitting}
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Requesting...
                    </>
                  ) : (
                    <>
                      <MessageSquare className="w-4 h-4 mr-2" />
                      Request Callback
                    </>
                  )}
                </Button>
              </div>

              {/* Hours */}
              <div className="flex items-center justify-center gap-2 mt-4 text-xs text-muted-foreground">
                <Clock className="w-3 h-3" />
                <span>Available Mon-Fri 9am-8pm EST</span>
              </div>
            </>
          ) : (
            /* Success State */
            <div className="text-center py-4">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 200 }}
                className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-4"
              >
                <CheckCircle2 className="w-8 h-8 text-green-500" />
              </motion.div>
              <h3 className="text-xl font-semibold text-foreground mb-2">
                Callback Requested!
              </h3>
              <p className="text-muted-foreground mb-6">
                One of our agents will call you at <span className="text-foreground font-medium">{callbackPhone}</span> shortly.
              </p>
              <Button
                onClick={handleClose}
                variant="outline"
                className="border-primary/50 text-foreground hover:bg-primary/10"
              >
                Continue with Application
              </Button>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
