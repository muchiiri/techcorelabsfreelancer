import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { useContact } from '@/contexts/ContactContext';
import { Phone, Search, Filter, Eye, Trash2, Clock, CheckCircle, XCircle, Calendar, User } from 'lucide-react';
import type { ScheduledCall, CallStatus } from '@/types';

const Calls: React.FC = () => {
  const { toast } = useToast();
  const { calls, loading, updateCallStatus, deleteCall } = useContact();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<CallStatus | 'all'>('all');
  const [selectedCall, setSelectedCall] = useState<ScheduledCall | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);

  const filteredCalls = calls.filter(call => {
    const matchesSearch = 
      call.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      call.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (call.company && call.company.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (call.phone && call.phone.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (call.message && call.message.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesStatus = statusFilter === 'all' || call.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: CallStatus) => {
    switch (status) {
      case 'scheduled':
        return <Badge variant="default" className="bg-blue-500"><Clock className="w-3 h-3 mr-1" />Scheduled</Badge>;
      case 'completed':
        return <Badge variant="outline" className="border-green-500 text-green-600"><CheckCircle className="w-3 h-3 mr-1" />Completed</Badge>;
      case 'cancelled':
        return <Badge variant="outline" className="border-red-500 text-red-600"><XCircle className="w-3 h-3 mr-1" />Cancelled</Badge>;
      case 'no_show':
        return <Badge variant="outline" className="border-gray-500 text-gray-600"><XCircle className="w-3 h-3 mr-1" />No Show</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const handleStatusUpdate = async (callId: string, newStatus: CallStatus) => {
    try {
      await updateCallStatus(callId, newStatus);
    } catch (error) {
      console.error('Error updating call status:', error);
    }
  };

  const handleDelete = async (callId: string) => {
    if (window.confirm('Are you sure you want to delete this call? This action cannot be undone.')) {
      try {
        await deleteCall(callId);
      } catch (error) {
        console.error('Error deleting call:', error);
      }
    }
  };

  const handleViewCall = (call: ScheduledCall) => {
    setSelectedCall(call);
    setIsViewModalOpen(true);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const isUpcoming = (call: ScheduledCall) => {
    const callDateTime = new Date(`${call.preferredDate}T${call.preferredTime}`);
    return callDateTime > new Date() && call.status === 'scheduled';
  };

  const isPast = (call: ScheduledCall) => {
    const callDateTime = new Date(`${call.preferredDate}T${call.preferredTime}`);
    return callDateTime < new Date();
  };

  // Sort calls: upcoming first, then by date
  const sortedCalls = [...filteredCalls].sort((a, b) => {
    const aDateTime = new Date(`${a.preferredDate}T${a.preferredTime}`);
    const bDateTime = new Date(`${b.preferredDate}T${b.preferredTime}`);
    
    // Upcoming calls first
    if (isUpcoming(a) && !isUpcoming(b)) return -1;
    if (!isUpcoming(a) && isUpcoming(b)) return 1;
    
    // Then sort by date/time
    return aDateTime.getTime() - bDateTime.getTime();
  });

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Scheduled Calls</h1>
          <p className="text-muted-foreground">Manage consultation calls booked through your website</p>
        </div>
        <div className="flex items-center gap-2">
          <Phone className="w-5 h-5 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">{filteredCalls.length} calls</span>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Search calls..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={(value: CallStatus | 'all') => setStatusFilter(value)}>
              <SelectTrigger className="w-48">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Calls</SelectItem>
                <SelectItem value="scheduled">Scheduled</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
                <SelectItem value="no_show">No Show</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Calls List */}
      {loading ? (
        <Card>
          <CardContent className="p-8 text-center">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-muted-foreground">Loading calls...</p>
          </CardContent>
        </Card>
      ) : sortedCalls.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <Phone className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">No calls found</h3>
            <p className="text-muted-foreground">
              {searchTerm || statusFilter !== 'all' 
                ? 'Try adjusting your search or filter criteria.'
                : 'Scheduled calls from your website will appear here.'}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {sortedCalls.map((call) => (
            <Card 
              key={call.id} 
              className={`hover:shadow-md transition-shadow ${
                isUpcoming(call) ? 'border-l-4 border-l-blue-500' : 
                isPast(call) && call.status === 'scheduled' ? 'border-l-4 border-l-orange-500' : ''
              }`}
            >
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-3">
                      <h3 className="font-semibold text-foreground">{call.name}</h3>
                      {getStatusBadge(call.status)}
                      {isUpcoming(call) && (
                        <Badge variant="outline" className="border-blue-500 text-blue-600">
                          <Clock className="w-3 h-3 mr-1" />
                          Upcoming
                        </Badge>
                      )}
                      {isPast(call) && call.status === 'scheduled' && (
                        <Badge variant="outline" className="border-orange-500 text-orange-600">
                          <Clock className="w-3 h-3 mr-1" />
                          Overdue
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span>{call.email}</span>
                      {call.company && <span>• {call.company}</span>}
                      {call.phone && <span>• {call.phone}</span>}
                    </div>
                    <div className="flex items-center gap-4 text-sm">
                      <div className="flex items-center gap-1 text-foreground">
                        <Calendar className="w-4 h-4" />
                        <span>{formatDate(call.preferredDate)} at {call.preferredTime}</span>
                      </div>
                      <span className="text-muted-foreground">• Requested {formatDateTime(call.createdAt)}</span>
                    </div>
                    {call.message && (
                      <p className="text-muted-foreground line-clamp-2">{call.message}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 ml-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleViewCall(call)}
                    >
                      <Eye className="w-4 h-4 mr-1" />
                      View
                    </Button>
                    <Select
                      value={call.status}
                      onValueChange={(value: CallStatus) => handleStatusUpdate(call.id, value)}
                    >
                      <SelectTrigger className="w-36">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="scheduled">Scheduled</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                        <SelectItem value="no_show">No Show</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(call.id)}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* View Call Modal */}
      <Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Call Details</DialogTitle>
            <DialogDescription>
              View and manage this scheduled call
            </DialogDescription>
          </DialogHeader>
          {selectedCall && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Name</label>
                  <p className="text-foreground">{selectedCall.name}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Email</label>
                  <p className="text-foreground">{selectedCall.email}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {selectedCall.company && (
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Company</label>
                    <p className="text-foreground">{selectedCall.company}</p>
                  </div>
                )}
                {selectedCall.phone && (
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Phone</label>
                    <p className="text-foreground">{selectedCall.phone}</p>
                  </div>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Preferred Date</label>
                  <p className="text-foreground">{formatDate(selectedCall.preferredDate)}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Preferred Time</label>
                  <p className="text-foreground">{selectedCall.preferredTime}</p>
                </div>
              </div>
              {selectedCall.message && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Message</label>
                  <div className="mt-1 p-3 bg-muted rounded-md">
                    <p className="text-foreground whitespace-pre-wrap">{selectedCall.message}</p>
                  </div>
                </div>
              )}
              <div className="flex items-center justify-between pt-4 border-t">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Status</label>
                  <div className="mt-1">{getStatusBadge(selectedCall.status)}</div>
                </div>
                <div className="text-right">
                  <label className="text-sm font-medium text-muted-foreground">Requested</label>
                  <p className="text-foreground">{formatDateTime(selectedCall.createdAt)}</p>
                </div>
              </div>
              <div className="flex gap-3 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setIsViewModalOpen(false)}
                  className="flex-1"
                >
                  Close
                </Button>
                <Button
                  onClick={() => {
                    const subject = `Consultation Call - ${formatDate(selectedCall.preferredDate)}`;
                    const body = `Hi ${selectedCall.name},%0D%0A%0D%0AThank you for scheduling a consultation call with us.%0D%0A%0D%0ACall Details:%0D%0ADate: ${formatDate(selectedCall.preferredDate)}%0D%0ATime: ${selectedCall.preferredTime}%0D%0A%0D%0AWe look forward to speaking with you!`;
                    window.location.href = `mailto:${selectedCall.email}?subject=${subject}&body=${body}`;
                  }}
                  className="flex-1 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700"
                >
                  Send Email
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Calls;
