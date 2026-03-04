/**
 * Tests for enrollment form progress bar calculation
 */

import { describe, it, expect } from 'vitest';

describe('Enrollment Progress Bar', () => {
  const totalSteps = 5;

  it('should calculate 0% progress on step 1', () => {
    const currentStep = 1;
    const progressPercentage = ((currentStep - 1) / (totalSteps - 1)) * 100;
    expect(progressPercentage).toBe(0);
  });

  it('should calculate 25% progress on step 2', () => {
    const currentStep = 2;
    const progressPercentage = ((currentStep - 1) / (totalSteps - 1)) * 100;
    expect(progressPercentage).toBe(25);
  });

  it('should calculate 50% progress on step 3', () => {
    const currentStep = 3;
    const progressPercentage = ((currentStep - 1) / (totalSteps - 1)) * 100;
    expect(progressPercentage).toBe(50);
  });

  it('should calculate 75% progress on step 4', () => {
    const currentStep = 4;
    const progressPercentage = ((currentStep - 1) / (totalSteps - 1)) * 100;
    expect(progressPercentage).toBe(75);
  });

  it('should calculate 100% progress on step 5', () => {
    const currentStep = 5;
    const progressPercentage = ((currentStep - 1) / (totalSteps - 1)) * 100;
    expect(progressPercentage).toBe(100);
  });

  it('should round progress percentage correctly', () => {
    // Test with 6 steps to get non-integer percentages
    const sixSteps = 6;
    const currentStep = 2;
    const progressPercentage = ((currentStep - 1) / (sixSteps - 1)) * 100;
    expect(Math.round(progressPercentage)).toBe(20);
  });
});
