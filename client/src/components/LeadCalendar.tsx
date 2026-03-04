/*
 * LEAD CALENDAR: Admin dashboard for viewing appointments and lead inquiries
 * Displays leads in a calendar view with appointment details
 * Dark luxury theme matching the quiz design
 */

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { 
  Calendar, 
  ChevronLeft, 
  ChevronRight, 
  Clock, 
  User, 
  Mail, 
  Phone, 
  Building2,
  FileText,
  X,
  Filter,
  List,
  Grid3X3,
  Download,
  Search
} from 'lucide-react';
import { Lead } from '@/lib/leadData';

interface LeadCalendarProps {
  leads: Lead[];
  onClose?: () => void;
}

export function LeadCalendar({ leads, onClose }: LeadCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [viewMode, setViewMode] = useState<'calendar' | 'list'>('calendar');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Get calendar data
  const calendarData = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startingDay = firstDay.getDay();
    const totalDays = lastDay.getDate();

    const days: { date: Date; leads: Lead[]; isCurrentMonth: boolean }[] = [];

    // Previous month days
    const prevMonthLastDay = new Date(year, month, 0).getDate();
    for (let i = startingDay - 1; i >= 0; i--) {
      const date = new Date(year, month - 1, prevMonthLastDay - i);
      days.push({ date, leads: [], isCurrentMonth: false });
    }

    // Current month days
    for (let day = 1; day <= totalDays; day++) {
      const date = new Date(year, month, day);
      const dateStr = date.toISOString().split('T')[0];
      const dayLeads = leads.filter(lead => {
        const leadDate = new Date(lead.date).toISOString().split('T')[0];
        return leadDate === dateStr;
      });
      days.push({ date, leads: dayLeads, isCurrentMonth: true });
    }

    // Next month days
    const remainingDays = 42 - days.length;
    for (let day = 1; day <= remainingDays; day++) {
      const date = new Date(year, month + 1, day);
      days.push({ date, leads: [], isCurrentMonth: false });
    }

    return days;
  }, [currentDate, leads]);

  // Filter leads
  const filteredLeads = useMemo(() => {
    return leads.filter(lead => {
      const matchesStatus = filterStatus === 'all' || lead.status === filterStatus;
      const matchesSearch = searchQuery === '' || 
        lead.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lead.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lead.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lead.phone.includes(searchQuery);
      return matchesStatus && matchesSearch;
    });
  }, [leads, filterStatus, searchQuery]);

  // Get leads for selected date
  const selectedDateLeads = useMemo(() => {
    if (!selectedDate) return [];
    const dateStr = selectedDate.toISOString().split('T')[0];
    return leads.filter(lead => {
      const leadDate = new Date(lead.date).toISOString().split('T')[0];
      return leadDate === dateStr;
    });
  }, [selectedDate, leads]);

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(prev.getMonth() + (direction === 'next' ? 1 : -1));
      return newDate;
    });
  };

  const getStatusColor = (status: Lead['status']) => {
    switch (status) {
      case 'new': return 'bg-blue-500';
      case 'contacted': return 'bg-yellow-500';
      case 'scheduled': return 'bg-green-500';
      case 'completed': return 'bg-primary';
      case 'cancelled': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusLabel = (status: Lead['status']) => {
    switch (status) {
      case 'new': return 'New Lead';
      case 'contacted': return 'Contacted';
      case 'scheduled': return 'Scheduled';
      case 'completed': return 'Completed';
      case 'cancelled': return 'Cancelled';
      default: return status;
    }
  };

  const exportToCSV = () => {
    const headers = ['Date', 'First Name', 'Last Name', 'Email', 'Phone', 'Solar Company', 'Contract Type', 'Status'];
    const rows = filteredLeads.map(lead => [
      lead.date,
      lead.firstName,
      lead.lastName,
      lead.email,
      lead.phone,
      lead.solarCompany || '',
      lead.contractType || '',
      lead.status
    ]);
    
    const csvContent = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `leads-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="w-full max-w-6xl max-h-[90vh] bg-gradient-to-b from-zinc-900 to-black border border-white/10 rounded-2xl overflow-hidden shadow-2xl"
      >
        {/* Header */}
        <div className="p-4 md:p-6 border-b border-white/10 bg-black/50">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/20 border border-primary/30">
                <Calendar className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h2 className="text-xl md:text-2xl font-bold text-foreground">Lead Calendar</h2>
                <p className="text-sm text-muted-foreground">{leads.length} total leads</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={exportToCSV}
                className="hidden md:flex"
              >
                <Download className="w-4 h-4 mr-2" />
                Export CSV
              </Button>
              {onClose && (
                <Button variant="ghost" size="icon" onClick={onClose}>
                  <X className="w-5 h-5" />
                </Button>
              )}
            </div>
          </div>

          {/* Controls */}
          <div className="flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search leads..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>

            <div className="flex items-center gap-3">
              {/* Status Filter */}
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-muted-foreground" />
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                >
                  <option value="all">All Status</option>
                  <option value="new">New</option>
                  <option value="contacted">Contacted</option>
                  <option value="scheduled">Scheduled</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              {/* View Toggle */}
              <div className="flex items-center bg-white/5 border border-white/10 rounded-lg p-1">
                <button
                  onClick={() => setViewMode('calendar')}
                  className={`p-2 rounded ${viewMode === 'calendar' ? 'bg-primary text-black' : 'text-muted-foreground hover:text-foreground'}`}
                >
                  <Grid3X3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded ${viewMode === 'list' ? 'bg-primary text-black' : 'text-muted-foreground hover:text-foreground'}`}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 md:p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          {viewMode === 'calendar' ? (
            <div className="space-y-4">
              {/* Month Navigation */}
              <div className="flex items-center justify-between mb-4">
                <Button variant="ghost" size="icon" onClick={() => navigateMonth('prev')}>
                  <ChevronLeft className="w-5 h-5" />
                </Button>
                <h3 className="text-lg font-semibold text-foreground">
                  {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
                </h3>
                <Button variant="ghost" size="icon" onClick={() => navigateMonth('next')}>
                  <ChevronRight className="w-5 h-5" />
                </Button>
              </div>

              {/* Calendar Grid */}
              <div className="grid grid-cols-7 gap-1">
                {/* Day Headers */}
                {dayNames.map(day => (
                  <div key={day} className="p-2 text-center text-xs font-medium text-muted-foreground">
                    {day}
                  </div>
                ))}

                {/* Calendar Days */}
                {calendarData.map((day, index) => {
                  const isToday = day.date.toDateString() === new Date().toDateString();
                  const isSelected = selectedDate?.toDateString() === day.date.toDateString();
                  
                  return (
                    <motion.button
                      key={index}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setSelectedDate(day.date)}
                      className={`
                        relative p-2 min-h-[80px] md:min-h-[100px] rounded-lg border transition-all text-left
                        ${day.isCurrentMonth ? 'bg-white/[0.02]' : 'bg-transparent opacity-40'}
                        ${isToday ? 'border-primary/50' : 'border-white/5'}
                        ${isSelected ? 'ring-2 ring-primary border-primary' : 'hover:border-white/20'}
                      `}
                    >
                      <span className={`text-sm font-medium ${isToday ? 'text-primary' : 'text-foreground'}`}>
                        {day.date.getDate()}
                      </span>
                      
                      {day.leads.length > 0 && (
                        <div className="mt-1 space-y-1">
                          {day.leads.slice(0, 2).map((lead, i) => (
                            <div
                              key={i}
                              className={`text-xs px-1.5 py-0.5 rounded truncate ${getStatusColor(lead.status)} text-white`}
                            >
                              {lead.firstName} {lead.lastName.charAt(0)}.
                            </div>
                          ))}
                          {day.leads.length > 2 && (
                            <div className="text-xs text-muted-foreground">
                              +{day.leads.length - 2} more
                            </div>
                          )}
                        </div>
                      )}
                    </motion.button>
                  );
                })}
              </div>

              {/* Selected Date Leads */}
              <AnimatePresence>
                {selectedDate && selectedDateLeads.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 20 }}
                    className="mt-6 p-4 bg-white/[0.02] border border-white/10 rounded-xl"
                  >
                    <h4 className="text-lg font-semibold text-foreground mb-4">
                      Leads for {selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                    </h4>
                    <div className="space-y-3">
                      {selectedDateLeads.map((lead) => (
                        <motion.div
                          key={lead.id}
                          whileHover={{ scale: 1.01 }}
                          onClick={() => setSelectedLead(lead)}
                          className="p-4 bg-white/[0.03] border border-white/10 rounded-lg cursor-pointer hover:border-primary/30 transition-all"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                                <User className="w-5 h-5 text-primary" />
                              </div>
                              <div>
                                <p className="font-medium text-foreground">{lead.firstName} {lead.lastName}</p>
                                <p className="text-sm text-muted-foreground">{lead.email}</p>
                              </div>
                            </div>
                            <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(lead.status)} text-white`}>
                              {getStatusLabel(lead.status)}
                            </span>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            /* List View */
            <div className="space-y-3">
              {filteredLeads.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  No leads found matching your criteria
                </div>
              ) : (
                filteredLeads.map((lead) => (
                  <motion.div
                    key={lead.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    whileHover={{ scale: 1.005 }}
                    onClick={() => setSelectedLead(lead)}
                    className="p-4 bg-white/[0.02] border border-white/10 rounded-xl cursor-pointer hover:border-primary/30 transition-all"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                          <User className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                          <p className="font-semibold text-foreground">{lead.firstName} {lead.lastName}</p>
                          <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground mt-1">
                            <span className="flex items-center gap-1">
                              <Mail className="w-3 h-3" />
                              {lead.email}
                            </span>
                            <span className="flex items-center gap-1">
                              <Phone className="w-3 h-3" />
                              {lead.phone}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 ml-16 md:ml-0">
                        <div className="text-right">
                          <p className="text-sm text-muted-foreground">
                            {new Date(lead.date).toLocaleDateString()}
                          </p>
                          {lead.solarCompany && (
                            <p className="text-xs text-muted-foreground flex items-center gap-1 justify-end">
                              <Building2 className="w-3 h-3" />
                              {lead.solarCompany}
                            </p>
                          )}
                        </div>
                        <span className={`px-3 py-1.5 rounded-lg text-xs font-medium ${getStatusColor(lead.status)} text-white`}>
                          {getStatusLabel(lead.status)}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Lead Detail Modal */}
        <AnimatePresence>
          {selectedLead && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-60 bg-black/80 flex items-center justify-center p-4"
              onClick={() => setSelectedLead(null)}
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-lg bg-gradient-to-b from-zinc-900 to-black border border-white/10 rounded-2xl p-6 shadow-2xl"
              >
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold text-foreground">Lead Details</h3>
                  <Button variant="ghost" size="icon" onClick={() => setSelectedLead(null)}>
                    <X className="w-5 h-5" />
                  </Button>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center">
                      <User className="w-8 h-8 text-primary" />
                    </div>
                    <div>
                      <p className="text-xl font-semibold text-foreground">
                        {selectedLead.firstName} {selectedLead.lastName}
                      </p>
                      <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${getStatusColor(selectedLead.status)} text-white mt-1`}>
                        {getStatusLabel(selectedLead.status)}
                      </span>
                    </div>
                  </div>

                  <div className="grid gap-3 pt-4 border-t border-white/10">
                    <div className="flex items-center gap-3 text-foreground">
                      <Mail className="w-5 h-5 text-muted-foreground" />
                      <a href={`mailto:${selectedLead.email}`} className="hover:text-primary transition-colors">
                        {selectedLead.email}
                      </a>
                    </div>
                    <div className="flex items-center gap-3 text-foreground">
                      <Phone className="w-5 h-5 text-muted-foreground" />
                      <a href={`tel:${selectedLead.phone}`} className="hover:text-primary transition-colors">
                        {selectedLead.phone}
                      </a>
                    </div>
                    <div className="flex items-center gap-3 text-foreground">
                      <Clock className="w-5 h-5 text-muted-foreground" />
                      <span>Submitted: {new Date(selectedLead.date).toLocaleString()}</span>
                    </div>
                    {selectedLead.solarCompany && (
                      <div className="flex items-center gap-3 text-foreground">
                        <Building2 className="w-5 h-5 text-muted-foreground" />
                        <span>{selectedLead.solarCompany}</span>
                      </div>
                    )}
                    {selectedLead.contractType && (
                      <div className="flex items-center gap-3 text-foreground">
                        <FileText className="w-5 h-5 text-muted-foreground" />
                        <span>{selectedLead.contractType}</span>
                      </div>
                    )}
                  </div>

                  {selectedLead.appointmentDate && (
                    <div className="p-4 bg-primary/10 border border-primary/20 rounded-lg mt-4">
                      <p className="text-sm font-medium text-primary mb-2">Scheduled Appointment</p>
                      <p className="text-foreground">
                        {selectedLead.appointmentDate} at {selectedLead.appointmentTime}
                        {selectedLead.appointmentTimezone && ` (${selectedLead.appointmentTimezone})`}
                      </p>
                    </div>
                  )}

                  <div className="flex gap-3 pt-4">
                    <Button
                      className="flex-1"
                      style={{
                        background: 'linear-gradient(135deg, #D4A853 0%, #E8B923 50%, #D4A853 100%)',
                      }}
                      onClick={() => window.location.href = `mailto:${selectedLead.email}`}
                    >
                      <Mail className="w-4 h-4 mr-2" />
                      Email
                    </Button>
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={() => window.location.href = `tel:${selectedLead.phone}`}
                    >
                      <Phone className="w-4 h-4 mr-2" />
                      Call
                    </Button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}

export default LeadCalendar;
