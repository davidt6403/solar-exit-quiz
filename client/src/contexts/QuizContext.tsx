/*
 * QUIZ CONTEXT: State management for the Solar Exit Partners quiz
 * Handles quiz progress, answers, and contact information
 */

import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { quizQuestions, WEBHOOK_URL } from '@/lib/quizData';

export interface ContactInfo {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  solarCompanyOther?: string;
}

export interface QuizState {
  currentStep: number;
  answers: Record<string, string>;
  contactInfo: ContactInfo | null;
  appointmentDate: string | null;
  appointmentTime: string | null;
  isComplete: boolean;
  isSubmitting: boolean;
  leadId: string | null;
}

interface QuizContextType {
  state: QuizState;
  setAnswer: (questionId: string, value: string) => void;
  nextStep: () => void;
  prevStep: () => void;
  setContactInfo: (info: ContactInfo) => void;
  setAppointment: (date: string, time: string) => void;
  submitLead: () => Promise<void>;
  updateLeadWithAppointment: () => Promise<void>;
  resetQuiz: () => void;
  totalQuestions: number;
  currentQuestion: typeof quizQuestions[0] | null;
  progress: number;
}

const initialState: QuizState = {
  currentStep: 0,
  answers: {},
  contactInfo: null,
  appointmentDate: null,
  appointmentTime: null,
  isComplete: false,
  isSubmitting: false,
  leadId: null,
};

const QuizContext = createContext<QuizContextType | undefined>(undefined);

export function QuizProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<QuizState>(initialState);

  const totalQuestions = quizQuestions.length;
  const currentQuestion = state.currentStep < totalQuestions ? quizQuestions[state.currentStep] : null;
  const progress = Math.min((state.currentStep / (totalQuestions + 2)) * 100, 100); // +2 for contact + scheduling

  const setAnswer = useCallback((questionId: string, value: string) => {
    setState(prev => ({
      ...prev,
      answers: { ...prev.answers, [questionId]: value },
    }));
  }, []);

  const nextStep = useCallback(() => {
    setState(prev => ({
      ...prev,
      currentStep: prev.currentStep + 1,
    }));
  }, []);

  const prevStep = useCallback(() => {
    setState(prev => ({
      ...prev,
      currentStep: Math.max(0, prev.currentStep - 1),
    }));
  }, []);

  const setContactInfo = useCallback((info: ContactInfo) => {
    setState(prev => ({
      ...prev,
      contactInfo: info,
    }));
  }, []);

  const setAppointment = useCallback((date: string, time: string) => {
    setState(prev => ({
      ...prev,
      appointmentDate: date,
      appointmentTime: time,
      isComplete: true,
    }));
  }, []);

  const generateLeadId = () => {
    return `SEP-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  };

  const submitLead = useCallback(async () => {
    if (!state.contactInfo) return;

    setState(prev => ({ ...prev, isSubmitting: true }));

    const leadId = generateLeadId();

    const payload = {
      lead_id: leadId,
      timestamp: new Date().toISOString(),
      source: 'solar_exit_quiz',
      contact: {
        first_name: state.contactInfo.firstName,
        last_name: state.contactInfo.lastName,
        email: state.contactInfo.email,
        phone: state.contactInfo.phone,
      },
      quiz_answers: state.answers,
      solar_company: state.answers.solar_company === 'other' 
        ? state.contactInfo.solarCompanyOther 
        : state.answers.solar_company,
      appointment: null,
      status: 'new_lead',
    };

    try {
      await fetch(WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        mode: 'no-cors',
        body: JSON.stringify(payload),
      });

      setState(prev => ({
        ...prev,
        leadId,
        isSubmitting: false,
      }));
    } catch (error) {
      console.error('Error submitting lead:', error);
      setState(prev => ({ ...prev, isSubmitting: false }));
    }
  }, [state.contactInfo, state.answers]);

  const updateLeadWithAppointment = useCallback(async () => {
    if (!state.contactInfo || !state.appointmentDate || !state.appointmentTime) return;

    const payload = {
      lead_id: state.leadId,
      timestamp: new Date().toISOString(),
      source: 'solar_exit_quiz',
      contact: {
        first_name: state.contactInfo.firstName,
        last_name: state.contactInfo.lastName,
        email: state.contactInfo.email,
        phone: state.contactInfo.phone,
      },
      quiz_answers: state.answers,
      solar_company: state.answers.solar_company === 'other' 
        ? state.contactInfo.solarCompanyOther 
        : state.answers.solar_company,
      appointment: {
        date: state.appointmentDate,
        time: state.appointmentTime,
      },
      status: 'appointment_scheduled',
    };

    try {
      await fetch(WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        mode: 'no-cors',
        body: JSON.stringify(payload),
      });
    } catch (error) {
      console.error('Error updating lead with appointment:', error);
    }
  }, [state]);

  const resetQuiz = useCallback(() => {
    setState(initialState);
  }, []);

  return (
    <QuizContext.Provider
      value={{
        state,
        setAnswer,
        nextStep,
        prevStep,
        setContactInfo,
        setAppointment,
        submitLead,
        updateLeadWithAppointment,
        resetQuiz,
        totalQuestions,
        currentQuestion,
        progress,
      }}
    >
      {children}
    </QuizContext.Provider>
  );
}

export function useQuiz() {
  const context = useContext(QuizContext);
  if (context === undefined) {
    throw new Error('useQuiz must be used within a QuizProvider');
  }
  return context;
}
