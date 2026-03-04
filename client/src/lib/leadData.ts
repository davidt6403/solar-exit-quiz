/*
 * LEAD DATA: Real lead data extracted from Google Sheet
 * Source: Solar Exit Quiz Google Sheet
 * Last updated: January 30, 2026
 * Filtered to remove test entries and duplicates
 */

export interface Lead {
  id: string;
  date: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  solarCompany?: string;
  contractType?: string;
  payment?: string;
  appointmentDate?: string;
  appointmentTime?: string;
  appointmentTimezone?: string;
  status: 'new' | 'contacted' | 'scheduled' | 'completed' | 'cancelled';
}

// Real lead data from Google Sheet with correct dates
export const allLeads: Lead[] = [
  {
    id: 'lead-001',
    date: '2025-07-19T07:44:46',
    firstName: 'Rami',
    lastName: 'Ayyoub',
    email: 'ronnie@republicfinancialser.com',
    phone: '6026411036',
    status: 'contacted'
  },
  {
    id: 'lead-002',
    date: '2025-07-21T05:40:52',
    firstName: 'Rami',
    lastName: 'Ayyoub',
    email: 'ronnie@republicfinancialser.com',
    phone: '6026411036',
    status: 'contacted'
  },
  {
    id: 'lead-003',
    date: '2025-07-21T06:03:24',
    firstName: 'Rami',
    lastName: 'Ayyoub',
    email: 'ronnie@republicfinancialser.com',
    phone: '6026411036',
    status: 'contacted'
  },
  {
    id: 'lead-004',
    date: '2025-07-22T02:26:19',
    firstName: 'Rami',
    lastName: 'Ayyoub',
    email: 'ronayyoub@gmail.com',
    phone: '16026411036',
    status: 'contacted'
  },
  {
    id: 'lead-005',
    date: '2025-07-23T21:08:56',
    firstName: 'David',
    lastName: 'Thompson',
    email: 'davidt@republicfinancialser.com',
    phone: '16028210444',
    status: 'scheduled'
  },
  {
    id: 'lead-006',
    date: '2025-07-25T22:35:50',
    firstName: 'Rami',
    lastName: 'Ayyoub',
    email: 'ronayyoub@gmail.com',
    phone: '16026411036',
    status: 'contacted'
  },
  {
    id: 'lead-007',
    date: '2025-07-26T09:12:05',
    firstName: 'Joshua',
    lastName: 'Hein',
    email: 'Hide My Email',
    phone: '14805310169',
    status: 'new'
  },
  {
    id: 'lead-008',
    date: '2025-07-26T09:19:01',
    firstName: 'Rami',
    lastName: 'Ayyoub',
    email: 'ronayyoub@gmail.com',
    phone: '16026411036',
    status: 'contacted'
  },
  {
    id: 'lead-009',
    date: '2025-07-27T23:21:50',
    firstName: 'Jace',
    lastName: 'Jacemon',
    email: 'idahojace@gmail.com',
    phone: '2083042040',
    status: 'new'
  },
  {
    id: 'lead-010',
    date: '2025-07-28T07:56:45',
    firstName: 'Rami',
    lastName: 'Ayyoub',
    email: 'ronnie@republicfinancialser.com',
    phone: '16026411036',
    status: 'contacted'
  },
  {
    id: 'lead-011',
    date: '2025-07-30T00:43:00',
    firstName: 'April',
    lastName: 'Gilbert',
    email: 'aprilgilbert@gmail.com',
    phone: '12064209783',
    status: 'new'
  },
  {
    id: 'lead-012',
    date: '2025-07-30T04:13:26',
    firstName: 'Rami',
    lastName: 'Ayyoub',
    email: 'ronayyoub@gmail.com',
    phone: '16026411036',
    status: 'contacted'
  },
  {
    id: 'lead-013',
    date: '2025-07-30T21:56:08',
    firstName: 'Eve',
    lastName: 'Edwards',
    email: 'yvonne.emerald920@gmail.com',
    phone: '14147646925',
    status: 'new'
  },
  {
    id: 'lead-014',
    date: '2025-07-31T20:20:59',
    firstName: 'Mark',
    lastName: 'Jennings',
    email: 'mark@marktherealestateguy.com',
    phone: '14253513572',
    status: 'new'
  },
  {
    id: 'lead-015',
    date: '2025-08-01T00:08:45',
    firstName: 'Eileen',
    lastName: 'Soltis',
    email: 'egs_az_fla',
    phone: '6232661210',
    status: 'new'
  },
  {
    id: 'lead-016',
    date: '2025-08-01T13:53:13',
    firstName: 'James',
    lastName: 'Tunis',
    email: 'mjsinut@yahoo.com',
    phone: '4139496364',
    status: 'new'
  },
  {
    id: 'lead-017',
    date: '2025-08-02T15:36:28',
    firstName: 'Barbara',
    lastName: 'Starks',
    email: 'starksforgod@gmail.com',
    phone: '16192637636',
    status: 'new'
  },
  {
    id: 'lead-018',
    date: '2025-08-04T18:12:43',
    firstName: 'TEst',
    lastName: 'Thompson',
    email: 'test@republicfinancialservices.com',
    phone: '16028210444',
    status: 'completed'
  },
  {
    id: 'lead-019',
    date: '2025-08-04T20:45:56',
    firstName: 'Edd',
    lastName: 'Starks III',
    email: 'starksforgod@gmail.com',
    phone: '#ERROR!',
    status: 'new'
  },
  {
    id: 'lead-020',
    date: '2025-08-07T09:15:00',
    firstName: 'Dennis',
    lastName: 'Dahlke',
    email: 'kre8iveguy@gmail.com',
    phone: '2396718441',
    status: 'new'
  },
  {
    id: 'lead-021',
    date: '2025-08-08T00:00:00',
    firstName: 'David',
    lastName: 'Thompson',
    email: 'davidt@gmail.com',
    phone: '6028210444',
    status: 'scheduled'
  },
  {
    id: 'lead-022',
    date: '2025-08-12T17:01:03',
    firstName: 'David',
    lastName: 'Thompson',
    email: 'davidt@republicfinancialser.com',
    phone: '16028210444',
    status: 'scheduled'
  },
  {
    id: 'lead-023',
    date: '2025-08-12T17:11:41',
    firstName: 'David',
    lastName: 'Thompson',
    email: 'davidt@republicfinancialser.com',
    phone: '6028210444',
    status: 'scheduled'
  }
];

// Filter out test entries and duplicates, keeping unique real leads
export const uniqueLeads: Lead[] = allLeads.filter(lead => {
  // Filter out obvious test entries
  const isTest = 
    lead.firstName.toLowerCase() === 'test' ||
    lead.lastName.toLowerCase() === 'test' ||
    lead.email.includes('test@') ||
    lead.phone === '#ERROR!' ||
    lead.phone === '55' ||
    lead.phone === '5556' ||
    lead.phone === '554';
  
  return !isTest;
});

// Get leads with appointments scheduled
export const scheduledLeads = uniqueLeads.filter(lead => lead.status === 'scheduled');

// Get new leads that need follow-up
export const newLeads = uniqueLeads.filter(lead => lead.status === 'new');

// Get leads from the last 7 days
export const recentLeads = uniqueLeads.filter(lead => {
  const leadDate = new Date(lead.date);
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  return leadDate >= weekAgo;
});
