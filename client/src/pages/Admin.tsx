/*
 * ADMIN DASHBOARD: Lead management and appointment tracker
 * Displays real leads from the quiz with filtering and search
 * Data source: Live sync from Google Sheets via tRPC API
 * Dark luxury theme matching the quiz design
 */

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { LeadCalendar } from '@/components/LeadCalendar';
import { AdminLogin } from '@/components/AdminLogin';
import { trpc } from '@/lib/trpc';
import { 
  Calendar, 
  Users, 
  TrendingUp, 
  Clock,
  ArrowLeft,
  RefreshCw,
  AlertCircle,
  Phone,
  Mail,
  CheckCircle,
  XCircle,
  UserCheck,
  Download,
  Loader2,
  CloudOff
} from 'lucide-react';
import { Link } from 'wouter';

// Lead interface matching the API response
interface Lead {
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

export default function Admin() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [localLeads, setLocalLeads] = useState<Lead[]>([]);

  // Fetch leads from API
  const { data: leadsData, isLoading, error, refetch, isFetching } = trpc.leads.list.useQuery(undefined, {
    enabled: isAuthenticated,
    refetchOnWindowFocus: false,
    staleTime: 60000, // 1 minute
  });

  // Update local leads when API data changes
  useEffect(() => {
    if (leadsData?.leads) {
      setLocalLeads(leadsData.leads as Lead[]);
    }
  }, [leadsData]);

  // Check for existing authentication on mount
  useEffect(() => {
    const authStatus = sessionStorage.getItem('adminAuthenticated');
    const authTime = sessionStorage.getItem('adminAuthTime');
    
    if (authStatus === 'true' && authTime) {
      // Check if auth is less than 24 hours old
      const authAge = Date.now() - parseInt(authTime);
      const twentyFourHours = 24 * 60 * 60 * 1000;
      
      if (authAge < twentyFourHours) {
        setIsAuthenticated(true);
      } else {
        // Clear expired auth
        sessionStorage.removeItem('adminAuthenticated');
        sessionStorage.removeItem('adminAuthTime');
      }
    }
  }, []);

  // Show login screen if not authenticated
  if (!isAuthenticated) {
    return <AdminLogin onLogin={() => setIsAuthenticated(true)} />;
  }

  // Filter leads based on status and search
  const filteredLeads = localLeads.filter(lead => {
    const matchesStatus = statusFilter === 'all' || lead.status === statusFilter;
    const matchesSearch = searchQuery === '' || 
      `${lead.firstName} ${lead.lastName}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.phone.includes(searchQuery);
    return matchesStatus && matchesSearch;
  });

  // Calculate stats
  const stats = {
    total: localLeads.length,
    new: localLeads.filter(l => l.status === 'new').length,
    contacted: localLeads.filter(l => l.status === 'contacted').length,
    scheduled: localLeads.filter(l => l.status === 'scheduled').length,
    thisWeek: localLeads.filter(l => {
      const leadDate = new Date(l.date);
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      return leadDate >= weekAgo;
    }).length,
    thisMonth: localLeads.filter(l => {
      const leadDate = new Date(l.date);
      const monthAgo = new Date();
      monthAgo.setMonth(monthAgo.getMonth() - 1);
      return leadDate >= monthAgo;
    }).length
  };

  // Update lead status locally
  const updateLeadStatus = (leadId: string, newStatus: Lead['status']) => {
    setLocalLeads(prev => prev.map(lead => 
      lead.id === leadId ? { ...lead, status: newStatus } : lead
    ));
  };

  // Export leads to CSV
  const exportToCSV = () => {
    const headers = ['Date', 'First Name', 'Last Name', 'Email', 'Phone', 'Status'];
    const csvContent = [
      headers.join(','),
      ...filteredLeads.map(lead => [
        new Date(lead.date).toLocaleDateString(),
        lead.firstName,
        lead.lastName,
        lead.email,
        lead.phone,
        lead.status
      ].join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `solar-leads-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  // Refresh data from API
  const handleRefresh = () => {
    refetch();
  };

  useEffect(() => {
    document.title = 'Admin Dashboard | Solar Exit Partners';
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-zinc-950 to-black">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-black/80 backdrop-blur-xl">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/">
                <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Quiz
                </Button>
              </Link>
              <div className="h-6 w-px bg-white/10" />
              <h1 className="text-xl font-bold text-foreground">Lead Tracker</h1>
              {leadsData?.success && (
                <span className="hidden md:flex items-center gap-1 text-xs text-green-400">
                  <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                  Live
                </span>
              )}
            </div>
            <div className="flex items-center gap-3">
              {leadsData?.lastUpdated && (
                <span className="text-xs text-muted-foreground hidden md:block">
                  Last synced: {new Date(leadsData.lastUpdated).toLocaleTimeString()}
                </span>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={handleRefresh}
                disabled={isFetching}
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${isFetching ? 'animate-spin' : ''}`} />
                {isFetching ? 'Syncing...' : 'Sync'}
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Loading State */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
            <p className="text-muted-foreground">Loading leads from Google Sheets...</p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="flex flex-col items-center justify-center py-20">
            <CloudOff className="w-10 h-10 text-red-400 mb-4" />
            <p className="text-red-400 mb-4">Failed to load leads from Google Sheets</p>
            <Button onClick={() => refetch()} variant="outline">
              <RefreshCw className="w-4 h-4 mr-2" />
              Try Again
            </Button>
          </div>
        )}

        {/* Main Content */}
        {!isLoading && !error && (
          <>
            {/* Stats Cards */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="p-4 bg-white/[0.02] border border-white/10 rounded-xl"
              >
                <div className="flex items-center gap-2 mb-2">
                  <Users className="w-4 h-4 text-blue-400" />
                  <span className="text-xs text-muted-foreground">Total</span>
                </div>
                <p className="text-2xl font-bold text-foreground">{stats.total}</p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                className="p-4 bg-white/[0.02] border border-white/10 rounded-xl"
              >
                <div className="flex items-center gap-2 mb-2">
                  <AlertCircle className="w-4 h-4 text-green-400" />
                  <span className="text-xs text-muted-foreground">New</span>
                </div>
                <p className="text-2xl font-bold text-foreground">{stats.new}</p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="p-4 bg-white/[0.02] border border-white/10 rounded-xl"
              >
                <div className="flex items-center gap-2 mb-2">
                  <UserCheck className="w-4 h-4 text-yellow-400" />
                  <span className="text-xs text-muted-foreground">Contacted</span>
                </div>
                <p className="text-2xl font-bold text-foreground">{stats.contacted}</p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
                className="p-4 bg-white/[0.02] border border-white/10 rounded-xl"
              >
                <div className="flex items-center gap-2 mb-2">
                  <Calendar className="w-4 h-4 text-primary" />
                  <span className="text-xs text-muted-foreground">Scheduled</span>
                </div>
                <p className="text-2xl font-bold text-foreground">{stats.scheduled}</p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="p-4 bg-white/[0.02] border border-white/10 rounded-xl"
              >
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="w-4 h-4 text-purple-400" />
                  <span className="text-xs text-muted-foreground">This Week</span>
                </div>
                <p className="text-2xl font-bold text-foreground">{stats.thisWeek}</p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 }}
                className="p-4 bg-white/[0.02] border border-white/10 rounded-xl"
              >
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="w-4 h-4 text-cyan-400" />
                  <span className="text-xs text-muted-foreground">This Month</span>
                </div>
                <p className="text-2xl font-bold text-foreground">{stats.thisMonth}</p>
              </motion.div>
            </div>

            {/* Filters and Actions */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="mb-6 flex flex-col md:flex-row gap-4 items-start md:items-center justify-between"
            >
              <div className="flex flex-wrap gap-2">
                {['all', 'new', 'contacted', 'scheduled', 'completed', 'cancelled'].map(status => (
                  <Button
                    key={status}
                    variant={statusFilter === status ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setStatusFilter(status)}
                    className={statusFilter === status ? 'bg-primary text-primary-foreground' : ''}
                    style={statusFilter === status ? {
                      background: 'linear-gradient(135deg, #D4A853 0%, #E8B923 50%, #D4A853 100%)',
                    } : {}}
                  >
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </Button>
                ))}
              </div>
              <div className="flex gap-2 w-full md:w-auto">
                <input
                  type="text"
                  placeholder="Search leads..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1 md:w-64 px-4 py-2 bg-black/50 border border-white/10 rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50"
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowCalendar(!showCalendar)}
                >
                  <Calendar className="w-4 h-4 mr-2" />
                  {showCalendar ? 'List' : 'Calendar'}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={exportToCSV}
                >
                  <Download className="w-4 h-4 mr-2" />
                  Export
                </Button>
              </div>
            </motion.div>

            {/* Calendar View */}
            {showCalendar ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <LeadCalendar leads={filteredLeads} />
              </motion.div>
            ) : (
              /* Lead Table */
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.45 }}
                className="bg-white/[0.02] border border-white/10 rounded-xl overflow-hidden"
              >
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-white/10">
                        <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Date</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Name</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Contact</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Status</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {filteredLeads.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                            No leads found matching your criteria
                          </td>
                        </tr>
                      ) : (
                        filteredLeads.map((lead) => (
                          <tr key={lead.id} className="hover:bg-white/[0.02] transition-colors">
                            <td className="px-4 py-3 text-sm text-foreground">
                              {new Date(lead.date).toLocaleDateString()}
                            </td>
                            <td className="px-4 py-3">
                              <div className="text-sm font-medium text-foreground">
                                {lead.firstName} {lead.lastName}
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex flex-col gap-1">
                                <a 
                                  href={`mailto:${lead.email}`}
                                  className="text-xs text-muted-foreground hover:text-primary flex items-center gap-1"
                                >
                                  <Mail className="w-3 h-3" />
                                  {lead.email}
                                </a>
                                <a 
                                  href={`tel:${lead.phone}`}
                                  className="text-xs text-muted-foreground hover:text-primary flex items-center gap-1"
                                >
                                  <Phone className="w-3 h-3" />
                                  {lead.phone}
                                </a>
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                                lead.status === 'new' ? 'bg-green-500/20 text-green-400' :
                                lead.status === 'contacted' ? 'bg-yellow-500/20 text-yellow-400' :
                                lead.status === 'scheduled' ? 'bg-blue-500/20 text-blue-400' :
                                lead.status === 'completed' ? 'bg-primary/20 text-primary' :
                                'bg-red-500/20 text-red-400'
                              }`}>
                                {lead.status.charAt(0).toUpperCase() + lead.status.slice(1)}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => window.location.href = `tel:${lead.phone}`}
                                  className="text-muted-foreground hover:text-primary"
                                >
                                  <Phone className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => window.location.href = `mailto:${lead.email}`}
                                  className="text-muted-foreground hover:text-primary"
                                >
                                  <Mail className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => updateLeadStatus(lead.id, 'completed')}
                                  className="text-muted-foreground hover:text-green-400"
                                  title="Mark as completed"
                                >
                                  <CheckCircle className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => updateLeadStatus(lead.id, 'cancelled')}
                                  className="text-muted-foreground hover:text-red-400"
                                  title="Mark as cancelled"
                                >
                                  <XCircle className="w-4 h-4" />
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
