/**
 * Google Sheets API Integration
 * Fetches lead data from the Solar Exit Quiz Google Sheet
 */

import axios from 'axios';

// Google Sheet ID from the URL
const SHEET_ID = '14GX9iqhMOwSQcdnapPtLgxEIv6P7v4yYD00b03OaUiU';
const SHEET_NAME = 'Solar Quiz';

// Lead interface matching the frontend
export interface Lead {
  id: string;
  date: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  status: 'new' | 'contacted' | 'scheduled' | 'completed' | 'cancelled';
  contractType?: string;
  contractAge?: string;
  mainConcern?: string;
  monthlyPayment?: string;
  solarCompany?: string;
  timeline?: string;
  appointmentDate?: string;
  appointmentTime?: string;
}

/**
 * Fetches leads from Google Sheets using the public CSV export
 * This works for sheets that are publicly accessible
 */
export async function fetchLeadsFromSheet(): Promise<Lead[]> {
  try {
    // Use the Google Sheets CSV export URL
    const csvUrl = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(SHEET_NAME)}`;
    
    const response = await axios.get(csvUrl, {
      timeout: 10000,
      headers: {
        'Accept': 'text/csv',
      }
    });
    
    const csvData = response.data;
    const leads = parseCSVToLeads(csvData);
    
    return leads;
  } catch (error) {
    console.error('[GoogleSheets] Error fetching leads:', error);
    throw new Error('Failed to fetch leads from Google Sheets');
  }
}

/**
 * Parse CSV data into Lead objects
 */
function parseCSVToLeads(csvData: string): Lead[] {
  const lines = csvData.split('\n');
  if (lines.length < 2) return [];
  
  // Parse header row
  const headers = parseCSVRow(lines[0]);
  
  // Find column indices
  const columnMap: Record<string, number> = {};
  headers.forEach((header, index) => {
    const normalizedHeader = header.toLowerCase().trim();
    columnMap[normalizedHeader] = index;
  });
  
  const leads: Lead[] = [];
  
  // Parse data rows
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    
    const values = parseCSVRow(line);
    
    // Extract values based on column headers
    const firstName = getColumnValue(values, columnMap, ['first name', 'firstname', 'first_name']) || '';
    const lastName = getColumnValue(values, columnMap, ['last name', 'lastname', 'last_name']) || '';
    const email = getColumnValue(values, columnMap, ['email', 'email address']) || '';
    const phone = getColumnValue(values, columnMap, ['phone', 'phone number', 'telephone']) || '';
    const timestamp = getColumnValue(values, columnMap, ['timestamp', 'date', 'submitted', 'created']) || '';
    
    // Skip rows without essential data
    if (!firstName && !lastName && !email) continue;
    
    // Skip test entries
    if (firstName.toLowerCase().includes('test') || email.toLowerCase().includes('test')) continue;
    
    const lead: Lead = {
      id: `lead-${i}-${Date.now()}`,
      date: parseDate(timestamp),
      firstName: firstName,
      lastName: lastName,
      email: email,
      phone: phone,
      status: 'new',
      contractType: getColumnValue(values, columnMap, ['contract type', 'contract_type', 'type']),
      contractAge: getColumnValue(values, columnMap, ['contract age', 'contract_age', 'how long']),
      mainConcern: getColumnValue(values, columnMap, ['main concern', 'concern', 'reason']),
      monthlyPayment: getColumnValue(values, columnMap, ['monthly payment', 'payment', 'monthly']),
      solarCompany: getColumnValue(values, columnMap, ['solar company', 'company', 'provider']),
      timeline: getColumnValue(values, columnMap, ['timeline', 'urgency', 'when']),
      appointmentDate: getColumnValue(values, columnMap, ['appointment date', 'apt date']),
      appointmentTime: getColumnValue(values, columnMap, ['appointment time', 'apt time']),
    };
    
    leads.push(lead);
  }
  
  // Sort by date descending (newest first)
  leads.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  
  return leads;
}

/**
 * Parse a CSV row handling quoted values
 */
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

/**
 * Get column value by trying multiple possible header names
 */
function getColumnValue(values: string[], columnMap: Record<string, number>, possibleNames: string[]): string | undefined {
  for (const name of possibleNames) {
    const index = columnMap[name];
    if (index !== undefined && values[index]) {
      return values[index].replace(/^"|"$/g, '').trim();
    }
  }
  return undefined;
}

/**
 * Parse various date formats into ISO string
 */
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
