/*
 * CREDIT APPLICATION: Form for clients who choose payment plan option
 * Collects financial information for credit approval
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuiz } from '@/contexts/QuizContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  Loader2, 
  ArrowRight, 
  ArrowLeft,
  CreditCard,
  User,
  Briefcase,
  Home,
  CheckCircle2,
  Shield,
  Phone,
  Headphones,
  DollarSign
} from 'lucide-react';
import { getUTMDataForPayload } from '@/lib/utmTracking';
import { WEBHOOK_URL } from '@/lib/quizData';

interface CreditAppData {
  // Personal Information
  dateOfBirth: string;
  ssn: string;
  driversLicense: string;
  dlState: string;
  
  // Employment Information
  employmentStatus: string;
  employerName: string;
  jobTitle: string;
  monthlyIncome: string;
  yearsEmployed: string;
  
  // Residence Information
  residenceType: string;
  monthlyRent: string;
  yearsAtAddress: string;
  
  // Bank Information
  bankName: string;
  accountType: string;
  
  // Agreements
  agreesToCreditCheck: boolean;
  agreesToTerms: boolean;
}

const initialCreditData: CreditAppData = {
  dateOfBirth: '',
  ssn: '',
  driversLicense: '',
  dlState: '',
  employmentStatus: 'employed',
  employerName: '',
  jobTitle: '',
  monthlyIncome: '',
  yearsEmployed: '',
  residenceType: 'own',
  monthlyRent: '',
  yearsAtAddress: '',
  bankName: '',
  accountType: 'checking',
  agreesToCreditCheck: false,
  agreesToTerms: false,
};

const steps = [
  { id: 1, title: 'Personal', icon: User },
  { id: 2, title: 'Employment', icon: Briefcase },
  { id: 3, title: 'Residence', icon: Home },
  { id: 4, title: 'Review', icon: CheckCircle2 },
];

interface CreditApplicationProps {
  onComplete: () => void;
  onBack: () => void;
  onSpeakWithAgent: () => void;
}

export function CreditApplication({ onComplete, onBack, onSpeakWithAgent }: CreditApplicationProps) {
  const { state } = useQuiz();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<CreditAppData>(initialCreditData);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (field: keyof CreditAppData, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {};

    if (step === 1) {
      if (!formData.dateOfBirth) newErrors.dateOfBirth = 'Date of birth is required';
      if (!formData.ssn.trim() || formData.ssn.replace(/\D/g, '').length !== 9) {
        newErrors.ssn = 'Valid SSN is required';
      }
    }

    if (step === 2) {
      if (!formData.employerName.trim() && formData.employmentStatus === 'employed') {
        newErrors.employerName = 'Employer name is required';
      }
      if (!formData.monthlyIncome.trim()) newErrors.monthlyIncome = 'Monthly income is required';
    }

    if (step === 4) {
      if (!formData.agreesToCreditCheck) newErrors.agreesToCreditCheck = 'You must authorize the credit check';
      if (!formData.agreesToTerms) newErrors.agreesToTerms = 'You must agree to the terms';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, 4));
    }
  };

  const handlePrev = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const formatSSN = (value: string): string => {
    const digits = value.replace(/\D/g, '').slice(0, 9);
    if (digits.length <= 3) return digits;
    if (digits.length <= 5) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
    return `${digits.slice(0, 3)}-${digits.slice(3, 5)}-${digits.slice(5)}`;
  };

  const handleSubmit = async () => {
    if (!validateStep(4)) return;

    setIsSubmitting(true);

    const { traffic_source, device_info } = getUTMDataForPayload();

    const payload = {
      lead_id: state.leadId || `SEP-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
      source: 'solar_exit_quiz',
      type: 'credit_application',
      
      // Contact information
      contact: state.contactInfo ? {
        first_name: state.contactInfo.firstName,
        last_name: state.contactInfo.lastName,
        full_name: `${state.contactInfo.firstName} ${state.contactInfo.lastName}`,
        email: state.contactInfo.email,
        phone: state.contactInfo.phone,
      } : null,
      
      // Credit application data
      credit_application: {
        date_of_birth: formData.dateOfBirth,
        ssn_last_four: formData.ssn.replace(/\D/g, '').slice(-4),
        drivers_license: formData.driversLicense,
        dl_state: formData.dlState,
        employment_status: formData.employmentStatus,
        employer_name: formData.employerName,
        job_title: formData.jobTitle,
        monthly_income: formData.monthlyIncome,
        years_employed: formData.yearsEmployed,
        residence_type: formData.residenceType,
        monthly_rent: formData.monthlyRent,
        years_at_address: formData.yearsAtAddress,
        bank_name: formData.bankName,
        account_type: formData.accountType,
      },
      
      // Payment selection
      payment_option: 'payment_plan',
      
      // Tracking
      traffic_source,
      device_info,
      
      // Status
      status: 'credit_application_submitted',
      
      // Automation flags
      automation_flags: {
        run_credit_check: true,
        send_credit_decision: true,
        notify_finance_team: true,
        schedule_follow_up: true,
      },
      
      // Email forwarding - all inquiries go to this email
      forward_to_email: 'josephh@republicfinancialservices.com',
      notification_emails: ['josephh@republicfinancialservices.com'],
      
      // Agreements
      agreements: {
        credit_check_authorized: formData.agreesToCreditCheck,
        terms_accepted: formData.agreesToTerms,
        agreement_timestamp: new Date().toISOString(),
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
      onComplete();
    } catch (error) {
      console.error('Error submitting credit application:', error);
      setIsSubmitting(false);
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <motion.div
            key="step1"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-4"
          >
            <div className="text-center mb-6">
              <User className="w-10 h-10 text-primary mx-auto mb-3" />
              <h3 className="text-xl font-semibold text-foreground">Personal Information</h3>
              <p className="text-sm text-muted-foreground">Required for credit verification</p>
            </div>

            <div className="space-y-4">
              <div>
                <Label htmlFor="dateOfBirth" className="text-foreground">Date of Birth *</Label>
                <Input
                  id="dateOfBirth"
                  type="date"
                  value={formData.dateOfBirth}
                  onChange={(e) => handleChange('dateOfBirth', e.target.value)}
                  className={`bg-white/[0.03] border-white/[0.08] text-foreground ${errors.dateOfBirth ? 'border-destructive' : ''}`}
                />
                {errors.dateOfBirth && <p className="text-xs text-destructive mt-1">{errors.dateOfBirth}</p>}
              </div>

              <div>
                <Label htmlFor="ssn" className="text-foreground">Social Security Number *</Label>
                <Input
                  id="ssn"
                  type="text"
                  placeholder="XXX-XX-XXXX"
                  value={formData.ssn}
                  onChange={(e) => handleChange('ssn', formatSSN(e.target.value))}
                  className={`bg-white/[0.03] border-white/[0.08] text-foreground ${errors.ssn ? 'border-destructive' : ''}`}
                />
                {errors.ssn && <p className="text-xs text-destructive mt-1">{errors.ssn}</p>}
                <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                  <Shield className="w-3 h-3" />
                  Your SSN is encrypted and secure
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="driversLicense" className="text-foreground">Driver's License #</Label>
                  <Input
                    id="driversLicense"
                    placeholder="License number"
                    value={formData.driversLicense}
                    onChange={(e) => handleChange('driversLicense', e.target.value)}
                    className="bg-white/[0.03] border-white/[0.08] text-foreground"
                  />
                </div>
                <div>
                  <Label htmlFor="dlState" className="text-foreground">State</Label>
                  <Input
                    id="dlState"
                    placeholder="CA"
                    maxLength={2}
                    value={formData.dlState}
                    onChange={(e) => handleChange('dlState', e.target.value.toUpperCase())}
                    className="bg-white/[0.03] border-white/[0.08] text-foreground"
                  />
                </div>
              </div>
            </div>
          </motion.div>
        );

      case 2:
        return (
          <motion.div
            key="step2"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-4"
          >
            <div className="text-center mb-6">
              <Briefcase className="w-10 h-10 text-primary mx-auto mb-3" />
              <h3 className="text-xl font-semibold text-foreground">Employment Information</h3>
              <p className="text-sm text-muted-foreground">Tell us about your income</p>
            </div>

            <div className="space-y-4">
              <div>
                <Label htmlFor="employmentStatus" className="text-foreground">Employment Status *</Label>
                <select
                  id="employmentStatus"
                  value={formData.employmentStatus}
                  onChange={(e) => handleChange('employmentStatus', e.target.value)}
                  className="w-full h-10 px-3 rounded-md bg-white/[0.03] border border-white/[0.08] text-foreground"
                >
                  <option value="employed">Employed</option>
                  <option value="self_employed">Self-Employed</option>
                  <option value="retired">Retired</option>
                  <option value="unemployed">Unemployed</option>
                  <option value="other">Other</option>
                </select>
              </div>

              {formData.employmentStatus === 'employed' && (
                <>
                  <div>
                    <Label htmlFor="employerName" className="text-foreground">Employer Name *</Label>
                    <Input
                      id="employerName"
                      placeholder="Company name"
                      value={formData.employerName}
                      onChange={(e) => handleChange('employerName', e.target.value)}
                      className={`bg-white/[0.03] border-white/[0.08] text-foreground ${errors.employerName ? 'border-destructive' : ''}`}
                    />
                    {errors.employerName && <p className="text-xs text-destructive mt-1">{errors.employerName}</p>}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label htmlFor="jobTitle" className="text-foreground">Job Title</Label>
                      <Input
                        id="jobTitle"
                        placeholder="Your position"
                        value={formData.jobTitle}
                        onChange={(e) => handleChange('jobTitle', e.target.value)}
                        className="bg-white/[0.03] border-white/[0.08] text-foreground"
                      />
                    </div>
                    <div>
                      <Label htmlFor="yearsEmployed" className="text-foreground">Years Employed</Label>
                      <Input
                        id="yearsEmployed"
                        type="number"
                        placeholder="0"
                        value={formData.yearsEmployed}
                        onChange={(e) => handleChange('yearsEmployed', e.target.value)}
                        className="bg-white/[0.03] border-white/[0.08] text-foreground"
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <Label htmlFor="monthlyIncome" className="text-foreground">Monthly Income (Gross) *</Label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="monthlyIncome"
                    type="number"
                    placeholder="5000"
                    value={formData.monthlyIncome}
                    onChange={(e) => handleChange('monthlyIncome', e.target.value)}
                    className={`pl-8 bg-white/[0.03] border-white/[0.08] text-foreground ${errors.monthlyIncome ? 'border-destructive' : ''}`}
                  />
                </div>
                {errors.monthlyIncome && <p className="text-xs text-destructive mt-1">{errors.monthlyIncome}</p>}
              </div>
            </div>
          </motion.div>
        );

      case 3:
        return (
          <motion.div
            key="step3"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-4"
          >
            <div className="text-center mb-6">
              <Home className="w-10 h-10 text-primary mx-auto mb-3" />
              <h3 className="text-xl font-semibold text-foreground">Residence & Banking</h3>
              <p className="text-sm text-muted-foreground">Additional verification details</p>
            </div>

            <div className="space-y-4">
              <div>
                <Label htmlFor="residenceType" className="text-foreground">Residence Type</Label>
                <select
                  id="residenceType"
                  value={formData.residenceType}
                  onChange={(e) => handleChange('residenceType', e.target.value)}
                  className="w-full h-10 px-3 rounded-md bg-white/[0.03] border border-white/[0.08] text-foreground"
                >
                  <option value="own">Own</option>
                  <option value="rent">Rent</option>
                  <option value="other">Other</option>
                </select>
              </div>

              {formData.residenceType === 'rent' && (
                <div>
                  <Label htmlFor="monthlyRent" className="text-foreground">Monthly Rent</Label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="monthlyRent"
                      type="number"
                      placeholder="1500"
                      value={formData.monthlyRent}
                      onChange={(e) => handleChange('monthlyRent', e.target.value)}
                      className="pl-8 bg-white/[0.03] border-white/[0.08] text-foreground"
                    />
                  </div>
                </div>
              )}

              <div>
                <Label htmlFor="yearsAtAddress" className="text-foreground">Years at Current Address</Label>
                <Input
                  id="yearsAtAddress"
                  type="number"
                  placeholder="2"
                  value={formData.yearsAtAddress}
                  onChange={(e) => handleChange('yearsAtAddress', e.target.value)}
                  className="bg-white/[0.03] border-white/[0.08] text-foreground"
                />
              </div>

              <div>
                <Label htmlFor="bankName" className="text-foreground">Bank Name</Label>
                <Input
                  id="bankName"
                  placeholder="Bank of America, Chase, etc."
                  value={formData.bankName}
                  onChange={(e) => handleChange('bankName', e.target.value)}
                  className="bg-white/[0.03] border-white/[0.08] text-foreground"
                />
              </div>

              <div>
                <Label htmlFor="accountType" className="text-foreground">Primary Account Type</Label>
                <select
                  id="accountType"
                  value={formData.accountType}
                  onChange={(e) => handleChange('accountType', e.target.value)}
                  className="w-full h-10 px-3 rounded-md bg-white/[0.03] border border-white/[0.08] text-foreground"
                >
                  <option value="checking">Checking</option>
                  <option value="savings">Savings</option>
                </select>
              </div>
            </div>
          </motion.div>
        );

      case 4:
        return (
          <motion.div
            key="step4"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-4"
          >
            <div className="text-center mb-6">
              <CheckCircle2 className="w-10 h-10 text-primary mx-auto mb-3" />
              <h3 className="text-xl font-semibold text-foreground">Review & Submit</h3>
              <p className="text-sm text-muted-foreground">Authorize credit check to proceed</p>
            </div>

            {/* Summary */}
            <div className="bg-white/[0.02] border border-white/[0.05] rounded-xl p-4 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Applicant</span>
                <span className="text-foreground">{state.contactInfo?.firstName} {state.contactInfo?.lastName}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Employment</span>
                <span className="text-foreground capitalize">{formData.employmentStatus.replace('_', ' ')}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Monthly Income</span>
                <span className="text-foreground">${formData.monthlyIncome}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">SSN</span>
                <span className="text-foreground">***-**-{formData.ssn.replace(/\D/g, '').slice(-4)}</span>
              </div>
            </div>

            {/* Agreements */}
            <div className="space-y-3 pt-2">
              <div className="flex items-start gap-3">
                <Checkbox
                  id="agreesToCreditCheck"
                  checked={formData.agreesToCreditCheck}
                  onCheckedChange={(checked) => handleChange('agreesToCreditCheck', checked as boolean)}
                  className={errors.agreesToCreditCheck ? 'border-destructive' : ''}
                />
                <Label htmlFor="agreesToCreditCheck" className="text-sm text-muted-foreground cursor-pointer leading-relaxed">
                  I authorize Solar Exit Partners and its financing partners to obtain my credit report for the purpose of evaluating my payment plan application. This may result in a soft or hard credit inquiry. *
                </Label>
              </div>

              <div className="flex items-start gap-3">
                <Checkbox
                  id="agreesToTerms"
                  checked={formData.agreesToTerms}
                  onCheckedChange={(checked) => handleChange('agreesToTerms', checked as boolean)}
                  className={errors.agreesToTerms ? 'border-destructive' : ''}
                />
                <Label htmlFor="agreesToTerms" className="text-sm text-muted-foreground cursor-pointer leading-relaxed">
                  I certify that all information provided is accurate and complete. I understand that providing false information may result in denial of my application. *
                </Label>
              </div>
            </div>

            {/* Trust badge */}
            <div className="flex items-center justify-center gap-2 pt-4 text-sm text-muted-foreground">
              <Shield className="w-4 h-4 text-primary" />
              <span>256-bit SSL encryption protects your data</span>
            </div>
          </motion.div>
        );

      default:
        return null;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="w-full max-w-xl mx-auto px-2"
    >
      {/* Header */}
      <div className="text-center mb-4">
        <h2 className="text-xl font-semibold text-foreground" style={{ fontFamily: 'var(--font-display)' }}>
          Payment Plan Application
        </h2>
      </div>

      {/* Step indicator */}
      <div className="flex items-center justify-center gap-2 mb-6">
        {steps.map((step, index) => {
          const Icon = step.icon;
          const isActive = currentStep === step.id;
          const isComplete = currentStep > step.id;
          
          return (
            <div key={step.id} className="flex items-center">
              <div
                className={`
                  flex items-center justify-center w-8 h-8 rounded-full transition-all duration-300
                  ${isActive ? 'bg-primary text-primary-foreground' : ''}
                  ${isComplete ? 'bg-primary/20 text-primary' : ''}
                  ${!isActive && !isComplete ? 'bg-white/[0.05] text-muted-foreground' : ''}
                `}
              >
                {isComplete ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : (
                  <Icon className="w-4 h-4" />
                )}
              </div>
              {index < steps.length - 1 && (
                <div 
                  className={`w-8 h-[2px] mx-1 transition-colors duration-300 ${
                    isComplete ? 'bg-primary' : 'bg-white/[0.1]'
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Form content */}
      <div className="bg-white/[0.02] border border-white/[0.05] rounded-2xl p-5 md:p-6">
        <AnimatePresence mode="wait">
          {renderStepContent()}
        </AnimatePresence>

        {/* Navigation buttons */}
        <div className="flex items-center justify-between mt-6 pt-4 border-t border-white/[0.05]">
          <Button
            type="button"
            variant="ghost"
            onClick={currentStep === 1 ? onBack : handlePrev}
            className="text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            {currentStep === 1 ? 'Back' : 'Previous'}
          </Button>

          {currentStep < 4 ? (
            <Button
              type="button"
              onClick={handleNext}
              className="bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              Next
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          ) : (
            <Button
              type="button"
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="bg-primary hover:bg-primary/90 text-primary-foreground min-w-[160px]"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <CreditCard className="w-4 h-4 mr-2" />
                  Submit Application
                </>
              )}
            </Button>
          )}
        </div>
      </div>

      {/* Speak with Agent */}
      <div className="text-center mt-4">
        <Button
          onClick={onSpeakWithAgent}
          variant="ghost"
          className="text-muted-foreground hover:text-foreground text-sm"
        >
          <Headphones className="w-4 h-4 mr-2" />
          Need help? Speak with a Live Agent
        </Button>
        <p className="text-xs text-muted-foreground mt-1">
          <Phone className="w-3 h-3 inline mr-1" />
          <a href="tel:+18889183519" className="text-primary hover:underline">(888) 918-3519</a>
        </p>
      </div>
    </motion.div>
  );
}
