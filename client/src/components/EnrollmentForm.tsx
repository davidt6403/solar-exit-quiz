/*
 * ENROLLMENT FORM: Complete application for solar contract exit services
 * Collects detailed information needed to process the client's case
 * Includes multi-select issues question (select all that apply)
 * Sends data to webhook upon completion
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuiz } from '@/contexts/QuizContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  Loader2, 
  ArrowRight, 
  ArrowLeft,
  Home,
  FileText,
  CheckCircle2,
  Shield,
  DollarSign,
  AlertTriangle,
  Headphones,
  Phone
} from 'lucide-react';
import { getUTMDataForPayload } from '@/lib/utmTracking';
import { ContractUpload } from '@/components/ContractUpload';
import { calculateLeadScore } from '@/lib/leadScoring';
import { WEBHOOK_URL } from '@/lib/quizData';

// Issues options for "select all that apply"
const issueOptions = [
  { id: 'pressured', label: 'Felt heavily pressured', icon: '😤' },
  { id: 'promised_savings', label: 'Promised savings that never materialized', icon: '💰' },
  { id: 'company_out_of_business', label: 'Solar company is out of business', icon: '🏢' },
  { id: 'roof_damage', label: 'Roof damage from installation', icon: '🏠' },
  { id: 'panels_not_working', label: 'Solar panels not working properly', icon: '⚡' },
  { id: 'salesrep_not_truthful', label: 'Sales rep was not truthful', icon: '🤥' },
  { id: 'hidden_fees', label: 'Hidden fees or charges', icon: '📋' },
  { id: 'contract_misrepresentation', label: 'Contract terms were misrepresented', icon: '📝' },
  { id: 'poor_customer_service', label: 'Poor customer service', icon: '📞' },
  { id: 'selling_home', label: 'Need to sell my home', icon: '🏡' },
  { id: 'other', label: 'Other issues', icon: '❓' },
];

interface EnrollmentData {
  // Property Information
  propertyAddress: string;
  propertyCity: string;
  propertyState: string;
  propertyZip: string;
  propertyType: string;
  isOwner: boolean;
  
  // Issues (select all that apply)
  selectedIssues: string[];
  otherIssueDetails: string;
  
  // Solar Contract Details
  contractStartDate: string;
  contractLength: string;
  monthlyPayment: string;
  escalationRate: string;
  buyoutAmount: string;
  hasContractCopy: boolean;
  
  // Financial Information
  currentElectricBill: string;
  systemProduction: string;
  additionalNotes: string;
  
  // Agreements
  agreesToTerms: boolean;
  agreesToPrivacy: boolean;
  authorizeContact: boolean;
  
  // Contract upload
  contractUrl: string;
  contractFileName: string;
}

const initialEnrollmentData: EnrollmentData = {
  propertyAddress: '',
  propertyCity: '',
  propertyState: '',
  propertyZip: '',
  propertyType: 'single_family',
  isOwner: true,
  selectedIssues: [],
  otherIssueDetails: '',
  contractStartDate: '',
  contractLength: '',
  monthlyPayment: '',
  escalationRate: '',
  buyoutAmount: '',
  hasContractCopy: false,
  currentElectricBill: '',
  systemProduction: '',
  additionalNotes: '',
  agreesToTerms: false,
  agreesToPrivacy: false,
  authorizeContact: false,
  contractUrl: '',
  contractFileName: '',
};

const steps = [
  { id: 1, title: 'Property', icon: Home },
  { id: 2, title: 'Issues', icon: AlertTriangle },
  { id: 3, title: 'Contract', icon: FileText },
  { id: 4, title: 'Details', icon: DollarSign },
  { id: 5, title: 'Review', icon: CheckCircle2 },
];

interface EnrollmentFormProps {
  onComplete: () => void;
  onBack: () => void;
  onSpeakWithAgent?: () => void;
}

export function EnrollmentForm({ onComplete, onBack, onSpeakWithAgent }: EnrollmentFormProps) {
  const { state } = useQuiz();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<EnrollmentData>(initialEnrollmentData);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (field: keyof EnrollmentData, value: string | boolean | string[]) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const toggleIssue = (issueId: string) => {
    setFormData(prev => {
      const currentIssues = prev.selectedIssues;
      if (currentIssues.includes(issueId)) {
        return { ...prev, selectedIssues: currentIssues.filter(id => id !== issueId) };
      } else {
        return { ...prev, selectedIssues: [...currentIssues, issueId] };
      }
    });
  };

  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {};

    if (step === 1) {
      if (!formData.propertyAddress.trim()) newErrors.propertyAddress = 'Address is required';
      if (!formData.propertyCity.trim()) newErrors.propertyCity = 'City is required';
      if (!formData.propertyState.trim()) newErrors.propertyState = 'State is required';
      if (!formData.propertyZip.trim()) newErrors.propertyZip = 'ZIP code is required';
    }

    if (step === 2) {
      if (formData.selectedIssues.length === 0) newErrors.selectedIssues = 'Please select at least one issue';
    }

    if (step === 3) {
      if (!formData.contractStartDate) newErrors.contractStartDate = 'Contract start date is required';
      if (!formData.monthlyPayment.trim()) newErrors.monthlyPayment = 'Monthly payment is required';
    }

    if (step === 5) {
      if (!formData.agreesToTerms) newErrors.agreesToTerms = 'You must agree to the terms';
      if (!formData.agreesToPrivacy) newErrors.agreesToPrivacy = 'You must agree to the privacy policy';
      if (!formData.authorizeContact) newErrors.authorizeContact = 'Authorization is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, 5));
    }
  };

  const handlePrev = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const handleSubmit = async () => {
    if (!validateStep(5)) return;

    setIsSubmitting(true);

    const { traffic_source, device_info } = getUTMDataForPayload();
    const leadScore = calculateLeadScore(state.answers);

    // Get labels for selected issues
    const selectedIssueLabels = formData.selectedIssues.map(id => {
      const issue = issueOptions.find(opt => opt.id === id);
      return issue ? issue.label : id;
    });

    const payload = {
      lead_id: state.leadId || `SEP-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
      source: 'solar_exit_quiz',
      type: 'enrollment_application',
      
      // Contact information
      contact: state.contactInfo ? {
        first_name: state.contactInfo.firstName,
        last_name: state.contactInfo.lastName,
        full_name: `${state.contactInfo.firstName} ${state.contactInfo.lastName}`,
        email: state.contactInfo.email,
        phone: state.contactInfo.phone,
        phone_formatted: formatPhoneForSMS(state.contactInfo.phone),
      } : null,
      
      // Property information
      property: {
        address: formData.propertyAddress,
        city: formData.propertyCity,
        state: formData.propertyState,
        zip: formData.propertyZip,
        full_address: `${formData.propertyAddress}, ${formData.propertyCity}, ${formData.propertyState} ${formData.propertyZip}`,
        type: formData.propertyType,
        is_owner: formData.isOwner,
      },
      
      // Issues experienced (select all that apply)
      issues: {
        selected_issues: formData.selectedIssues,
        issue_labels: selectedIssueLabels,
        other_details: formData.otherIssueDetails,
        issue_count: formData.selectedIssues.length,
      },
      
      // Solar contract details
      solar_contract: {
        provider: state.answers.solar_company === 'other' 
          ? state.contactInfo?.solarCompanyOther 
          : state.answers.solar_company,
        contract_type: state.answers.contract_type,
        start_date: formData.contractStartDate,
        length_years: formData.contractLength,
        monthly_payment: formData.monthlyPayment,
        escalation_rate: formData.escalationRate,
        buyout_amount: formData.buyoutAmount,
        has_contract_copy: formData.hasContractCopy,
        contract_document_url: formData.contractUrl || null,
        contract_document_name: formData.contractFileName || null,
      },
      
      // Additional details
      details: {
        current_electric_bill: formData.currentElectricBill,
        system_production: formData.systemProduction,
        reason_for_exit: state.answers.main_concern,
        additional_notes: formData.additionalNotes,
      },
      
      // Quiz answers
      quiz_answers: state.answers,
      
      // Lead scoring
      lead_score: {
        priority: leadScore.priority,
        score: leadScore.score,
        max_score: leadScore.maxScore,
        qualification_level: leadScore.qualificationLevel,
        urgency_level: leadScore.urgencyLevel,
      },
      
      // Tracking
      traffic_source,
      device_info,
      
      // Appointment (if scheduled)
      appointment: state.appointmentDate ? {
        date: state.appointmentDate,
        time: state.appointmentTime,
      } : null,
      
      // Status
      status: 'enrollment_submitted',
      
      // Automation flags
      automation_flags: {
        send_enrollment_confirmation: true,
        send_welcome_packet: true,
        assign_case_manager: true,
        priority_processing: leadScore.priority === 'high',
        schedule_intake_call: true,
      },
      
      // Email forwarding - all inquiries go to this email
      forward_to_email: 'josephh@republicfinancialservices.com',
      notification_emails: ['josephh@republicfinancialservices.com'],
      
      // Agreements
      agreements: {
        terms_accepted: formData.agreesToTerms,
        privacy_accepted: formData.agreesToPrivacy,
        contact_authorized: formData.authorizeContact,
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
      console.error('Error submitting enrollment:', error);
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
              <Home className="w-10 h-10 text-primary mx-auto mb-3" />
              <h3 className="text-xl font-semibold text-foreground">Property Information</h3>
              <p className="text-sm text-muted-foreground">Where is your solar system installed?</p>
            </div>

            <div className="space-y-4">
              <div>
                <Label htmlFor="propertyAddress" className="text-foreground">Street Address *</Label>
                <Input
                  id="propertyAddress"
                  placeholder="123 Main Street"
                  value={formData.propertyAddress}
                  onChange={(e) => handleChange('propertyAddress', e.target.value)}
                  className={`bg-white/[0.03] border-white/[0.08] text-foreground ${errors.propertyAddress ? 'border-destructive' : ''}`}
                />
                {errors.propertyAddress && <p className="text-xs text-destructive mt-1">{errors.propertyAddress}</p>}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="propertyCity" className="text-foreground">City *</Label>
                  <Input
                    id="propertyCity"
                    placeholder="Los Angeles"
                    value={formData.propertyCity}
                    onChange={(e) => handleChange('propertyCity', e.target.value)}
                    className={`bg-white/[0.03] border-white/[0.08] text-foreground ${errors.propertyCity ? 'border-destructive' : ''}`}
                  />
                  {errors.propertyCity && <p className="text-xs text-destructive mt-1">{errors.propertyCity}</p>}
                </div>
                <div>
                  <Label htmlFor="propertyState" className="text-foreground">State *</Label>
                  <Input
                    id="propertyState"
                    placeholder="CA"
                    maxLength={2}
                    value={formData.propertyState}
                    onChange={(e) => handleChange('propertyState', e.target.value.toUpperCase())}
                    className={`bg-white/[0.03] border-white/[0.08] text-foreground ${errors.propertyState ? 'border-destructive' : ''}`}
                  />
                  {errors.propertyState && <p className="text-xs text-destructive mt-1">{errors.propertyState}</p>}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="propertyZip" className="text-foreground">ZIP Code *</Label>
                  <Input
                    id="propertyZip"
                    placeholder="90210"
                    value={formData.propertyZip}
                    onChange={(e) => handleChange('propertyZip', e.target.value)}
                    className={`bg-white/[0.03] border-white/[0.08] text-foreground ${errors.propertyZip ? 'border-destructive' : ''}`}
                  />
                  {errors.propertyZip && <p className="text-xs text-destructive mt-1">{errors.propertyZip}</p>}
                </div>
                <div>
                  <Label htmlFor="propertyType" className="text-foreground">Property Type</Label>
                  <select
                    id="propertyType"
                    value={formData.propertyType}
                    onChange={(e) => handleChange('propertyType', e.target.value)}
                    className="w-full h-10 px-3 rounded-md bg-white/[0.03] border border-white/[0.08] text-foreground"
                  >
                    <option value="single_family">Single Family</option>
                    <option value="townhouse">Townhouse</option>
                    <option value="condo">Condo</option>
                    <option value="multi_family">Multi-Family</option>
                    <option value="mobile_home">Mobile Home</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <Checkbox
                  id="isOwner"
                  checked={formData.isOwner}
                  onCheckedChange={(checked) => handleChange('isOwner', checked as boolean)}
                />
                <Label htmlFor="isOwner" className="text-sm text-muted-foreground cursor-pointer">
                  I am the property owner
                </Label>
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
              <AlertTriangle className="w-10 h-10 text-primary mx-auto mb-3" />
              <h3 className="text-xl font-semibold text-foreground">What Issues Have You Experienced?</h3>
              <p className="text-sm text-muted-foreground">Select all that apply</p>
            </div>

            <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2">
              {issueOptions.map((issue) => {
                const isSelected = formData.selectedIssues.includes(issue.id);
                return (
                  <motion.div
                    key={issue.id}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    onClick={() => toggleIssue(issue.id)}
                    className={`
                      flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all
                      ${isSelected 
                        ? 'bg-primary/20 border-2 border-primary' 
                        : 'bg-white/[0.02] border border-white/[0.08] hover:border-primary/30'}
                    `}
                  >
                    <div className={`
                      w-6 h-6 rounded-md flex items-center justify-center transition-colors
                      ${isSelected ? 'bg-primary text-primary-foreground' : 'bg-white/[0.05]'}
                    `}>
                      {isSelected ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : (
                        <span className="text-sm">{issue.icon}</span>
                      )}
                    </div>
                    <span className={`text-sm ${isSelected ? 'text-foreground font-medium' : 'text-muted-foreground'}`}>
                      {issue.label}
                    </span>
                  </motion.div>
                );
              })}
            </div>

            {errors.selectedIssues && (
              <p className="text-xs text-destructive text-center">{errors.selectedIssues}</p>
            )}

            {formData.selectedIssues.includes('other') && (
              <div className="pt-2">
                <Label htmlFor="otherIssueDetails" className="text-foreground">Please describe your other issues</Label>
                <Textarea
                  id="otherIssueDetails"
                  placeholder="Tell us more about the issues you've experienced..."
                  value={formData.otherIssueDetails}
                  onChange={(e) => handleChange('otherIssueDetails', e.target.value)}
                  className="bg-white/[0.03] border-white/[0.08] text-foreground min-h-[80px] mt-1"
                />
              </div>
            )}

            <p className="text-xs text-muted-foreground text-center pt-2">
              Selected: {formData.selectedIssues.length} issue{formData.selectedIssues.length !== 1 ? 's' : ''}
            </p>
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
              <FileText className="w-10 h-10 text-primary mx-auto mb-3" />
              <h3 className="text-xl font-semibold text-foreground">Solar Contract Details</h3>
              <p className="text-sm text-muted-foreground">Tell us about your solar agreement</p>
            </div>

            <div className="space-y-4">
              <div>
                <Label htmlFor="contractStartDate" className="text-foreground">Contract Start Date *</Label>
                <Input
                  id="contractStartDate"
                  type="date"
                  value={formData.contractStartDate}
                  onChange={(e) => handleChange('contractStartDate', e.target.value)}
                  className={`bg-white/[0.03] border-white/[0.08] text-foreground ${errors.contractStartDate ? 'border-destructive' : ''}`}
                />
                {errors.contractStartDate && <p className="text-xs text-destructive mt-1">{errors.contractStartDate}</p>}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="contractLength" className="text-foreground">Contract Length (years)</Label>
                  <select
                    id="contractLength"
                    value={formData.contractLength}
                    onChange={(e) => handleChange('contractLength', e.target.value)}
                    className="w-full h-10 px-3 rounded-md bg-white/[0.03] border border-white/[0.08] text-foreground"
                  >
                    <option value="">Select...</option>
                    <option value="10">10 years</option>
                    <option value="15">15 years</option>
                    <option value="20">20 years</option>
                    <option value="25">25 years</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <Label htmlFor="monthlyPayment" className="text-foreground">Monthly Payment *</Label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="monthlyPayment"
                      type="number"
                      placeholder="250"
                      value={formData.monthlyPayment}
                      onChange={(e) => handleChange('monthlyPayment', e.target.value)}
                      className={`pl-8 bg-white/[0.03] border-white/[0.08] text-foreground ${errors.monthlyPayment ? 'border-destructive' : ''}`}
                    />
                  </div>
                  {errors.monthlyPayment && <p className="text-xs text-destructive mt-1">{errors.monthlyPayment}</p>}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="escalationRate" className="text-foreground">Escalation Rate (%)</Label>
                  <Input
                    id="escalationRate"
                    type="text"
                    placeholder="2.9"
                    value={formData.escalationRate}
                    onChange={(e) => handleChange('escalationRate', e.target.value)}
                    className="bg-white/[0.03] border-white/[0.08] text-foreground"
                  />
                </div>
                <div>
                  <Label htmlFor="buyoutAmount" className="text-foreground">Buyout Amount (if known)</Label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="buyoutAmount"
                      type="number"
                      placeholder="25000"
                      value={formData.buyoutAmount}
                      onChange={(e) => handleChange('buyoutAmount', e.target.value)}
                      className="pl-8 bg-white/[0.03] border-white/[0.08] text-foreground"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <Checkbox
                  id="hasContractCopy"
                  checked={formData.hasContractCopy}
                  onCheckedChange={(checked) => handleChange('hasContractCopy', checked as boolean)}
                />
                <Label htmlFor="hasContractCopy" className="text-sm text-muted-foreground cursor-pointer">
                  I have a copy of my solar contract
                </Label>
              </div>

              {/* Contract Upload Section */}
              {formData.hasContractCopy && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="pt-4"
                >
                  <ContractUpload
                    leadEmail={state.contactInfo?.email}
                    onUploadComplete={(url, fileName) => {
                      handleChange('contractUrl', url);
                      handleChange('contractFileName', fileName);
                    }}
                  />
                </motion.div>
              )}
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
              <DollarSign className="w-10 h-10 text-primary mx-auto mb-3" />
              <h3 className="text-xl font-semibold text-foreground">Additional Details</h3>
              <p className="text-sm text-muted-foreground">Help us understand your situation better</p>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="currentElectricBill" className="text-foreground">Current Electric Bill</Label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="currentElectricBill"
                      type="number"
                      placeholder="150"
                      value={formData.currentElectricBill}
                      onChange={(e) => handleChange('currentElectricBill', e.target.value)}
                      className="pl-8 bg-white/[0.03] border-white/[0.08] text-foreground"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="systemProduction" className="text-foreground">System Size (kW)</Label>
                  <Input
                    id="systemProduction"
                    type="text"
                    placeholder="6.5"
                    value={formData.systemProduction}
                    onChange={(e) => handleChange('systemProduction', e.target.value)}
                    className="bg-white/[0.03] border-white/[0.08] text-foreground"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="additionalNotes" className="text-foreground">Additional Notes (Optional)</Label>
                <Textarea
                  id="additionalNotes"
                  placeholder="Any additional information that might help us with your case..."
                  value={formData.additionalNotes}
                  onChange={(e) => handleChange('additionalNotes', e.target.value)}
                  className="bg-white/[0.03] border-white/[0.08] text-foreground min-h-[100px]"
                />
              </div>
            </div>
          </motion.div>
        );

      case 5:
        return (
          <motion.div
            key="step5"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-4"
          >
            <div className="text-center mb-6">
              <CheckCircle2 className="w-10 h-10 text-primary mx-auto mb-3" />
              <h3 className="text-xl font-semibold text-foreground">Review & Submit</h3>
              <p className="text-sm text-muted-foreground">Please review and agree to proceed</p>
            </div>

            {/* Summary */}
            <div className="bg-white/[0.02] border border-white/[0.05] rounded-xl p-4 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Property</span>
                <span className="text-foreground">{formData.propertyCity}, {formData.propertyState}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Issues Reported</span>
                <span className="text-foreground">{formData.selectedIssues.length} issue{formData.selectedIssues.length !== 1 ? 's' : ''}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Monthly Payment</span>
                <span className="text-foreground">${formData.monthlyPayment}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Solar Provider</span>
                <span className="text-foreground capitalize">{state.answers.solar_company || 'Not specified'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Contact</span>
                <span className="text-foreground">{state.contactInfo?.email}</span>
              </div>
            </div>

            {/* Agreements */}
            <div className="space-y-3 pt-2">
              <div className="flex items-start gap-3">
                <Checkbox
                  id="agreesToTerms"
                  checked={formData.agreesToTerms}
                  onCheckedChange={(checked) => handleChange('agreesToTerms', checked as boolean)}
                  className={errors.agreesToTerms ? 'border-destructive' : ''}
                />
                <Label htmlFor="agreesToTerms" className="text-sm text-muted-foreground cursor-pointer leading-relaxed">
                  I agree to the <a href="https://solarexitpartners.com/terms" target="_blank" className="text-primary hover:underline">Terms of Service</a> and understand that Solar Exit Partners will review my case to determine eligibility. *
                </Label>
              </div>

              <div className="flex items-start gap-3">
                <Checkbox
                  id="agreesToPrivacy"
                  checked={formData.agreesToPrivacy}
                  onCheckedChange={(checked) => handleChange('agreesToPrivacy', checked as boolean)}
                  className={errors.agreesToPrivacy ? 'border-destructive' : ''}
                />
                <Label htmlFor="agreesToPrivacy" className="text-sm text-muted-foreground cursor-pointer leading-relaxed">
                  I have read and agree to the <a href="https://solarexitpartners.com/privacy" target="_blank" className="text-primary hover:underline">Privacy Policy</a>. *
                </Label>
              </div>

              <div className="flex items-start gap-3">
                <Checkbox
                  id="authorizeContact"
                  checked={formData.authorizeContact}
                  onCheckedChange={(checked) => handleChange('authorizeContact', checked as boolean)}
                  className={errors.authorizeContact ? 'border-destructive' : ''}
                />
                <Label htmlFor="authorizeContact" className="text-sm text-muted-foreground cursor-pointer leading-relaxed">
                  I authorize Solar Exit Partners to contact me via phone, email, and SMS regarding my application and solar contract exit options. *
                </Label>
              </div>
            </div>

            {/* Trust badge */}
            <div className="flex items-center justify-center gap-2 pt-4 text-sm text-muted-foreground">
              <Shield className="w-4 h-4 text-primary" />
              <span>Your information is secure and confidential</span>
            </div>
          </motion.div>
        );

      default:
        return null;
    }
  };

  // Calculate progress percentage
  const progressPercentage = ((currentStep - 1) / (steps.length - 1)) * 100;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="w-full max-w-xl mx-auto px-2"
    >
      {/* Progress Bar */}
      <div className="mb-6">
        {/* Progress percentage and step count */}
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-muted-foreground">
            Step {currentStep} of {steps.length}
          </span>
          <span className="text-xs font-medium text-primary">
            {Math.round(progressPercentage)}% Complete
          </span>
        </div>
        
        {/* Progress bar track */}
        <div className="relative h-2 bg-white/[0.05] rounded-full overflow-hidden">
          {/* Animated progress fill */}
          <motion.div
            className="absolute inset-y-0 left-0 rounded-full"
            style={{
              background: 'linear-gradient(90deg, #D4A853 0%, #E8B923 50%, #D4A853 100%)',
              boxShadow: '0 0 10px rgba(212, 168, 83, 0.5)',
            }}
            initial={{ width: 0 }}
            animate={{ width: `${progressPercentage}%` }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          />
          {/* Shimmer effect */}
          <motion.div
            className="absolute inset-y-0 w-20 bg-gradient-to-r from-transparent via-white/20 to-transparent"
            animate={{ x: ['-100%', '500%'] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          />
        </div>
      </div>

      {/* Step indicator with icons */}
      <div className="flex items-center justify-between mb-6 px-1">
        {steps.map((step, index) => {
          const Icon = step.icon;
          const isActive = currentStep === step.id;
          const isComplete = currentStep > step.id;
          
          return (
            <div key={step.id} className="flex flex-col items-center relative">
              {/* Connector line (behind icons) */}
              {index < steps.length - 1 && (
                <div 
                  className="absolute top-4 left-1/2 w-full h-[2px] -z-10"
                  style={{ width: 'calc(100% + 2rem)', marginLeft: '0.5rem' }}
                >
                  <div className={`h-full transition-colors duration-300 ${
                    isComplete ? 'bg-primary' : 'bg-white/[0.1]'
                  }`} />
                </div>
              )}
              
              {/* Step circle */}
              <motion.div
                className={`
                  flex items-center justify-center w-8 h-8 rounded-full transition-all duration-300 relative z-10
                  ${isActive ? 'bg-primary text-primary-foreground ring-4 ring-primary/20' : ''}
                  ${isComplete ? 'bg-primary text-primary-foreground' : ''}
                  ${!isActive && !isComplete ? 'bg-white/[0.05] text-muted-foreground border border-white/[0.1]' : ''}
                `}
                animate={isActive ? { scale: [1, 1.1, 1] } : {}}
                transition={{ duration: 0.3 }}
              >
                {isComplete ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : (
                  <Icon className="w-4 h-4" />
                )}
              </motion.div>
              
              {/* Step title */}
              <span className={`
                text-[10px] mt-1.5 font-medium transition-colors duration-300
                ${isActive ? 'text-primary' : ''}
                ${isComplete ? 'text-primary/70' : ''}
                ${!isActive && !isComplete ? 'text-muted-foreground' : ''}
              `}>
                {step.title}
              </span>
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

          {currentStep < 5 ? (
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
              className="bg-primary hover:bg-primary/90 text-primary-foreground min-w-[140px]"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Submit Application
                </>
              )}
            </Button>
          )}
        </div>
      </div>

      {/* Speak with Agent */}
      {onSpeakWithAgent && (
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
      )}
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
