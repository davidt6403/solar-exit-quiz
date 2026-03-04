/**
 * Tests for leads API endpoint
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import * as googleSheets from './googleSheets';

describe('Google Sheets Lead Fetching', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should parse CSV row correctly with quoted values', () => {
    // Test the CSV parsing logic
    const testRow = '"John","Doe","john@example.com","555-1234"';
    const values = parseCSVRow(testRow);
    
    expect(values).toHaveLength(4);
    expect(values[0]).toBe('John');
    expect(values[1]).toBe('Doe');
    expect(values[2]).toBe('john@example.com');
    expect(values[3]).toBe('555-1234');
  });

  it('should handle empty CSV rows', () => {
    const testRow = '';
    const values = parseCSVRow(testRow);
    
    expect(values).toHaveLength(1);
    expect(values[0]).toBe('');
  });

  it('should parse date strings correctly', () => {
    // Test various date formats
    const isoDate = parseDate('2025-07-19T07:44:46');
    expect(new Date(isoDate).getFullYear()).toBe(2025);
    
    const usDate = parseDate('07/19/2025');
    expect(new Date(usDate).getMonth()).toBe(6); // July is 6 (0-indexed)
  });

  it('should return current date for invalid date strings', () => {
    const invalidDate = parseDate('not-a-date');
    const parsed = new Date(invalidDate);
    
    // Should be a valid date (current date)
    expect(parsed.getTime()).not.toBeNaN();
  });

  it('should filter out test entries', () => {
    const leads = [
      { id: '1', firstName: 'Test', lastName: 'User', email: 'test@test.com', phone: '123', date: '2025-01-01', status: 'new' as const },
      { id: '2', firstName: 'John', lastName: 'Doe', email: 'john@example.com', phone: '456', date: '2025-01-01', status: 'new' as const },
    ];
    
    const filtered = leads.filter(lead => {
      const isTest = 
        lead.firstName.toLowerCase() === 'test' ||
        lead.lastName.toLowerCase() === 'test' ||
        lead.email.includes('test@');
      return !isTest;
    });
    
    expect(filtered).toHaveLength(1);
    expect(filtered[0].firstName).toBe('John');
  });
});

// Helper functions for testing (copied from googleSheets.ts for isolated testing)
function parseCSVRow(row: string): string[] {
  const values: string[] = [];
  let current = '';
  let inQuotes = false;
  
  for (let i = 0; i < row.length; i++) {
    const char = row[i];
    
    if (char === '"') {
      if (inQuotes && row[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      values.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  
  values.push(current.trim());
  return values;
}

function parseDate(dateStr: string): string {
  if (!dateStr) return new Date().toISOString();
  
  // Try parsing as-is first
  const parsed = new Date(dateStr);
  if (!isNaN(parsed.getTime())) {
    return parsed.toISOString();
  }
  
  // Try MM/DD/YYYY format
  const parts = dateStr.split('/');
  if (parts.length === 3) {
    const [month, day, year] = parts;
    const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    if (!isNaN(date.getTime())) {
      return date.toISOString();
    }
  }
  
  return new Date().toISOString();
}
