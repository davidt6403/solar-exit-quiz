/*
 * QUIZ DATA: Solar Exit Partners Lead Generation Quiz
 * Questions designed to qualify leads and understand their situation
 */

export interface QuizOption {
  id: string;
  text: string;
  value: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  subtext?: string;
  options: QuizOption[];
  type: 'single' | 'multiple';
}

export const quizQuestions: QuizQuestion[] = [
  {
    id: 'contract_type',
    question: 'What type of solar agreement do you have?',
    subtext: 'Select the option that best describes your situation',
    type: 'single',
    options: [
      { id: 'lease', text: 'Solar Lease', value: 'lease' },
      { id: 'ppa', text: 'Power Purchase Agreement (PPA)', value: 'ppa' },
      { id: 'loan', text: 'Solar Loan', value: 'loan' },
      { id: 'purchase', text: 'Purchased Outright', value: 'purchase' },
      { id: 'unsure', text: "I'm Not Sure", value: 'unsure' },
    ],
  },
  {
    id: 'contract_age',
    question: 'How long have you had your solar contract?',
    subtext: 'This helps us understand your situation better',
    type: 'single',
    options: [
      { id: 'less_than_1', text: 'Less than 1 year', value: 'less_than_1' },
      { id: '1_to_3', text: '1-3 years', value: '1_to_3' },
      { id: '3_to_5', text: '3-5 years', value: '3_to_5' },
      { id: '5_to_10', text: '5-10 years', value: '5_to_10' },
      { id: 'more_than_10', text: 'More than 10 years', value: 'more_than_10' },
    ],
  },
  {
    id: 'main_concern',
    question: 'What is your primary concern with your solar contract?',
    subtext: 'Choose the issue that bothers you most',
    type: 'single',
    options: [
      { id: 'high_payments', text: 'Monthly payments are too high', value: 'high_payments' },
      { id: 'no_savings', text: "Not saving money as promised", value: 'no_savings' },
      { id: 'selling_home', text: 'Trying to sell my home', value: 'selling_home' },
      { id: 'system_issues', text: 'System not working properly', value: 'system_issues' },
      { id: 'misled', text: 'I was misled about the terms', value: 'misled' },
      { id: 'other', text: 'Other concerns', value: 'other' },
    ],
  },
  {
    id: 'monthly_payment',
    question: 'What is your approximate monthly solar payment?',
    subtext: 'An estimate is fine if you\'re not sure of the exact amount',
    type: 'single',
    options: [
      { id: 'under_100', text: 'Under $100', value: 'under_100' },
      { id: '100_200', text: '$100 - $200', value: '100_200' },
      { id: '200_300', text: '$200 - $300', value: '200_300' },
      { id: '300_400', text: '$300 - $400', value: '300_400' },
      { id: 'over_400', text: 'Over $400', value: 'over_400' },
      { id: 'not_sure', text: "I'm not sure", value: 'not_sure' },
    ],
  },
  {
    id: 'solar_company',
    question: 'Which company is your solar contract with?',
    subtext: 'Select your solar provider',
    type: 'single',
    options: [
      { id: 'sunrun', text: 'Sunrun', value: 'sunrun' },
      { id: 'vivint', text: 'Vivint Solar', value: 'vivint' },
      { id: 'tesla', text: 'Tesla / SolarCity', value: 'tesla' },
      { id: 'sunnova', text: 'Sunnova', value: 'sunnova' },
      { id: 'freedom', text: 'Freedom Forever', value: 'freedom' },
      { id: 'other', text: 'Other Company', value: 'other' },
    ],
  },
  {
    id: 'timeline',
    question: 'How soon are you looking to resolve this?',
    subtext: 'This helps us prioritize your case',
    type: 'single',
    options: [
      { id: 'asap', text: 'As soon as possible', value: 'asap' },
      { id: '1_3_months', text: 'Within 1-3 months', value: '1_3_months' },
      { id: '3_6_months', text: 'Within 3-6 months', value: '3_6_months' },
      { id: 'exploring', text: 'Just exploring options', value: 'exploring' },
    ],
  },
];

export const WEBHOOK_URL = 'https://hooks.zapier.com/hooks/catch/13718219/uq5u2jp/';
