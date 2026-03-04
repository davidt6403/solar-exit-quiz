/*
 * LEAD SCORING: Calculate lead priority and personalized messaging
 * Based on quiz answers to determine urgency and qualification
 */

export interface LeadScore {
  priority: 'high' | 'medium' | 'low';
  score: number;
  maxScore: number;
  qualificationLevel: 'highly_qualified' | 'qualified' | 'needs_nurturing';
  urgencyLevel: 'immediate' | 'soon' | 'exploring';
  headline: string;
  subheadline: string;
  callToAction: string;
  estimatedValue: 'high' | 'medium' | 'standard';
}

interface ScoringCriteria {
  agreement_type: Record<string, number>;
  contract_duration: Record<string, number>;
  primary_concern: Record<string, number>;
  monthly_payment: Record<string, number>;
  solar_company: Record<string, number>;
  timeline: Record<string, number>;
}

const scoringCriteria: ScoringCriteria = {
  agreement_type: {
    'lease': 10,
    'ppa': 10,
    'loan': 7,
    'purchased': 3,
    'not_sure': 5,
  },
  contract_duration: {
    'less_than_1': 6,
    '1_to_3': 8,
    '3_to_5': 10,
    '5_to_10': 9,
    'more_than_10': 7,
  },
  primary_concern: {
    'payments_too_high': 10,
    'not_saving_money': 9,
    'selling_home': 10,
    'system_not_working': 8,
    'misled_about_terms': 10,
    'other': 5,
  },
  monthly_payment: {
    'under_100': 5,
    '100_to_200': 7,
    '200_to_300': 9,
    '300_to_400': 10,
    'over_400': 10,
    'not_sure': 6,
  },
  solar_company: {
    'sunrun': 10,
    'vivint': 10,
    'tesla': 9,
    'sunnova': 9,
    'freedom_forever': 8,
    'other': 7,
  },
  timeline: {
    'asap': 10,
    '1_to_3_months': 8,
    '3_to_6_months': 5,
    'exploring': 3,
  },
};

/**
 * Calculate lead score based on quiz answers
 */
export function calculateLeadScore(answers: Record<string, string>): LeadScore {
  let totalScore = 0;
  const maxPossibleScore = 60; // Sum of max points for each category

  // Calculate score for each answer
  if (answers.agreement_type) {
    totalScore += scoringCriteria.agreement_type[answers.agreement_type] || 5;
  }
  if (answers.contract_duration) {
    totalScore += scoringCriteria.contract_duration[answers.contract_duration] || 5;
  }
  if (answers.primary_concern) {
    totalScore += scoringCriteria.primary_concern[answers.primary_concern] || 5;
  }
  if (answers.monthly_payment) {
    totalScore += scoringCriteria.monthly_payment[answers.monthly_payment] || 5;
  }
  if (answers.solar_company) {
    totalScore += scoringCriteria.solar_company[answers.solar_company] || 5;
  }
  if (answers.timeline) {
    totalScore += scoringCriteria.timeline[answers.timeline] || 5;
  }

  const scorePercentage = (totalScore / maxPossibleScore) * 100;

  // Determine priority
  let priority: 'high' | 'medium' | 'low';
  let qualificationLevel: 'highly_qualified' | 'qualified' | 'needs_nurturing';
  
  if (scorePercentage >= 75) {
    priority = 'high';
    qualificationLevel = 'highly_qualified';
  } else if (scorePercentage >= 50) {
    priority = 'medium';
    qualificationLevel = 'qualified';
  } else {
    priority = 'low';
    qualificationLevel = 'needs_nurturing';
  }

  // Determine urgency based on timeline answer
  let urgencyLevel: 'immediate' | 'soon' | 'exploring';
  if (answers.timeline === 'asap') {
    urgencyLevel = 'immediate';
  } else if (answers.timeline === '1_to_3_months' || answers.timeline === '3_to_6_months') {
    urgencyLevel = 'soon';
  } else {
    urgencyLevel = 'exploring';
  }

  // Determine estimated value based on monthly payment
  let estimatedValue: 'high' | 'medium' | 'standard';
  if (answers.monthly_payment === 'over_400' || answers.monthly_payment === '300_to_400') {
    estimatedValue = 'high';
  } else if (answers.monthly_payment === '200_to_300' || answers.monthly_payment === '100_to_200') {
    estimatedValue = 'medium';
  } else {
    estimatedValue = 'standard';
  }

  // Generate personalized messaging
  const { headline, subheadline, callToAction } = getPersonalizedMessaging(
    priority,
    urgencyLevel,
    answers
  );

  return {
    priority,
    score: totalScore,
    maxScore: maxPossibleScore,
    qualificationLevel,
    urgencyLevel,
    headline,
    subheadline,
    callToAction,
    estimatedValue,
  };
}

/**
 * Generate personalized messaging based on lead score and answers
 */
function getPersonalizedMessaging(
  priority: 'high' | 'medium' | 'low',
  urgencyLevel: 'immediate' | 'soon' | 'exploring',
  answers: Record<string, string>
): { headline: string; subheadline: string; callToAction: string } {
  // High priority + immediate urgency
  if (priority === 'high' && urgencyLevel === 'immediate') {
    if (answers.primary_concern === 'selling_home') {
      return {
        headline: "Priority Case: Home Sale Assistance",
        subheadline: "We understand the urgency of selling your home with a solar contract. Our team specializes in expedited exits for homeowners in your situation. A senior consultant will contact you within 24 hours.",
        callToAction: "Expect a call from our priority team soon",
      };
    }
    if (answers.primary_concern === 'misled_about_terms') {
      return {
        headline: "We're Here to Help You",
        subheadline: "You may have legal options available. Our specialists have helped thousands of homeowners in similar situations. We'll review your contract and explain your rights at no cost.",
        callToAction: "A specialist will reach out within 24 hours",
      };
    }
    return {
      headline: "High Priority: Fast-Track Assessment",
      subheadline: "Based on your responses, you're an excellent candidate for our solar exit program. Our priority team will contact you within 24 hours to discuss your options and create a personalized exit strategy.",
      callToAction: "Expect a call from our priority team soon",
    };
  }

  // High priority + soon
  if (priority === 'high') {
    return {
      headline: "Great News: You Qualify!",
      subheadline: "Your situation is well-suited for our solar contract exit services. We've helped thousands of homeowners like you break free from burdensome solar agreements. Our team will reach out to discuss your personalized options.",
      callToAction: "We'll be in touch within 1-2 business days",
    };
  }

  // Medium priority
  if (priority === 'medium') {
    if (answers.timeline === 'exploring') {
      return {
        headline: "Let's Explore Your Options",
        subheadline: "Thank you for taking the assessment. While you're still exploring, we can provide valuable information about your options. Our team will send you a free guide and follow up to answer any questions.",
        callToAction: "Check your email for your free guide",
      };
    }
    return {
      headline: "You Have Options",
      subheadline: "Based on your responses, there may be several paths forward for your solar contract situation. Our consultants will review your specific case and present the best options available to you.",
      callToAction: "A consultant will contact you soon",
    };
  }

  // Low priority / exploring
  return {
    headline: "Thank You for Your Interest",
    subheadline: "We've received your information and will be in touch to discuss how we might be able to help with your solar contract. In the meantime, feel free to explore our resources or reach out with any questions.",
    callToAction: "We'll follow up with helpful resources",
  };
}

/**
 * Get priority badge styling
 */
export function getPriorityBadgeStyle(priority: 'high' | 'medium' | 'low'): {
  bgColor: string;
  textColor: string;
  label: string;
} {
  switch (priority) {
    case 'high':
      return {
        bgColor: 'bg-green-500/20',
        textColor: 'text-green-400',
        label: 'High Priority',
      };
    case 'medium':
      return {
        bgColor: 'bg-yellow-500/20',
        textColor: 'text-yellow-400',
        label: 'Qualified Lead',
      };
    case 'low':
      return {
        bgColor: 'bg-blue-500/20',
        textColor: 'text-blue-400',
        label: 'Exploring Options',
      };
  }
}
