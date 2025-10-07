import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { toast } from 'sonner'
import { Plus, ExternalLink, Eye, Trash2, Copy, BarChart3 } from 'lucide-react'
import { useKYC } from '@/contexts/KYCContext'
import { useCRM } from '@/contexts/CRMContext'
import { useAuth } from '@/contexts/AuthContext'
import { KYCSubmissionDetails } from '@/components/kyc/KYCSubmissionDetails'
import type { KYCRequest, KYCSubmission, Client } from '@/types'

const KYCManagement: React.FC = () => {
  const { kycRequests, kycSubmissions, loading, createKYCRequest, updateKYCRequestStatus, deleteKYCRequest, deleteKYCSubmission, getKYCStats } = useKYC()
  const { clients } = useCRM()
  const { user } = useAuth()
  const [isNewKYCDialogOpen, setIsNewKYCDialogOpen] = useState(false)
  const [selectedClientId, setSelectedClientId] = useState<string>('')
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    submitted: 0,
    reviewed: 0,
    approved: 0,
    rejected: 0
  })
  const [selectedSubmission, setSelectedSubmission] = useState<KYCSubmission | null>(null)
  const [isSubmissionDetailsOpen, setIsSubmissionDetailsOpen] = useState(false)

  // Load stats on mount
  useEffect(() => {
    const loadStats = async () => {
      try {
        const statsData = await getKYCStats()
        setStats(statsData)
      } catch (error) {
        console.error('Error loading KYC stats:', error)
      }
    }
    
    if (!loading) {
      loadStats()
    }
  }, [loading, kycRequests, getKYCStats])

  // Filter KYC requests
  const filteredRequests = kycRequests.filter(request => {
    const matchesSearch = request.client?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         request.client?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         request.token.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'all' || request.status === statusFilter
    return matchesSearch && matchesStatus
  })

  // Filter KYC submissions
  const filteredSubmissions = kycSubmissions.filter(submission => {
    const matchesSearch = submission.businessName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         submission.primaryContactPerson?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         submission.emailAddress?.toLowerCase().includes(searchTerm.toLowerCase())
    return matchesSearch
  })

  const handleCreateKYCRequest = async () => {
    if (!selectedClientId || !user) {
      toast.error('Please select a client')
      return
    }

    try {
      const newRequest = await createKYCRequest(
        { clientId: selectedClientId },
        user.id
      )
      
      setIsNewKYCDialogOpen(false)
      setSelectedClientId('')
      toast.success('KYC request created successfully')
    } catch (error) {
      console.error('Error creating KYC request:', error)
    }
  }

  const handleStatusUpdate = async (requestId: string, newStatus: 'pending' | 'submitted' | 'reviewed' | 'approved' | 'rejected') => {
    try {
      await updateKYCRequestStatus(requestId, newStatus)
    } catch (error) {
      console.error('Error updating status:', error)
    }
  }

  const handleDeleteRequest = async (requestId: string) => {
    if (!confirm('Are you sure you want to delete this KYC request?')) return
    
    try {
      await deleteKYCRequest(requestId)
    } catch (error) {
      console.error('Error deleting request:', error)
    }
  }

  const handleDeleteSubmission = async (submissionId: string) => {
    if (!confirm('Are you sure you want to delete this KYC submission?')) return
    
    try {
      await deleteKYCSubmission(submissionId)
    } catch (error) {
      console.error('Error deleting submission:', error)
    }
  }

  const copyKYCLink = (token: string) => {
    const link = `${window.location.origin}/kyc/${token}`
    navigator.clipboard.writeText(link)
    toast.success('KYC link copied to clipboard')
  }

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'pending': return 'secondary'
      case 'submitted': return 'default'
      case 'reviewed': return 'outline'
      case 'approved': return 'default' // Changed from 'success' to 'default'
      case 'rejected': return 'destructive'
      default: return 'secondary'
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">Loading KYC data...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">KYC Management</h1>
          <p className="text-muted-foreground">Manage Know Your Customer submissions and requests</p>
        </div>
        
        <Dialog open={isNewKYCDialogOpen} onOpenChange={setIsNewKYCDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              New KYC Request
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New KYC Request</DialogTitle>
              <DialogDescription>
                Select a client to generate a new KYC request form. The client will receive a secure link to complete their KYC information.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="client">Select Client</Label>
                <Select value={selectedClientId} onValueChange={setSelectedClientId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a client..." />
                  </SelectTrigger>
                  <SelectContent>
                    {clients.map((client) => (
                      <SelectItem key={client.id} value={client.id}>
                        {client.name} ({client.email})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setIsNewKYCDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreateKYCRequest}>
                  Create Request
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Submitted</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.submitted}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Reviewed</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">{stats.reviewed}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Approved</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.approved}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rejected</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.rejected}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <Label htmlFor="search">Search</Label>
              <Input
                id="search"
                placeholder="Search by client name, email, or token..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="w-full md:w-48">
              <Label htmlFor="status">Status Filter</Label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="submitted">Submitted</SelectItem>
                  <SelectItem value="reviewed">Reviewed</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs for Requests and Submissions */}
      <Tabs defaultValue="requests" className="space-y-4">
        <TabsList>
          <TabsTrigger value="requests">KYC Requests ({filteredRequests.length})</TabsTrigger>
          <TabsTrigger value="submissions">KYC Submissions ({filteredSubmissions.length})</TabsTrigger>
        </TabsList>

        {/* KYC Requests Tab */}
        <TabsContent value="requests">
          <Card>
            <CardHeader>
              <CardTitle>KYC Requests</CardTitle>
            </CardHeader>
            <CardContent>
              {filteredRequests.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No KYC requests found
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Client</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Created</TableHead>
                      <TableHead>Expires</TableHead>
                      <TableHead>Generated By</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredRequests.map((request) => (
                      <TableRow key={request.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{request.client?.name || 'Unknown'}</div>
                            <div className="text-sm text-muted-foreground">{request.client?.email}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Select
                            value={request.status}
                            onValueChange={(value) => handleStatusUpdate(request.id, value as any)}
                          >
                            <SelectTrigger className="w-32">
                              <Badge variant={getStatusBadgeVariant(request.status)}>
                                {request.status}
                              </Badge>
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="pending">Pending</SelectItem>
                              <SelectItem value="submitted">Submitted</SelectItem>
                              <SelectItem value="reviewed">Reviewed</SelectItem>
                              <SelectItem value="approved">Approved</SelectItem>
                              <SelectItem value="rejected">Rejected</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell>
                          {new Date(request.createdAt).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          {new Date(request.expiresAt).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          {request.generatedByUser?.name || 'Unknown'}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => copyKYCLink(request.token)}
                            >
                              <Copy className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => window.open(`/kyc/${request.token}`, '_blank')}
                            >
                              <ExternalLink className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDeleteRequest(request.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* KYC Submissions Tab */}
        <TabsContent value="submissions">
          <Card>
            <CardHeader>
              <CardTitle>KYC Submissions</CardTitle>
            </CardHeader>
            <CardContent>
              {filteredSubmissions.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No KYC submissions found
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Business Name</TableHead>
                      <TableHead>Contact Person</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Submitted</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredSubmissions.map((submission) => (
                      <TableRow key={submission.id}>
                        <TableCell className="font-medium">
                          {submission.businessName}
                        </TableCell>
                        <TableCell>
                          {submission.primaryContactPerson}
                        </TableCell>
                        <TableCell>
                          {submission.emailAddress}
                        </TableCell>
                        <TableCell>
                          {submission.submittedAt ? new Date(submission.submittedAt).toLocaleDateString() : 'N/A'}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setSelectedSubmission(submission)
                                setIsSubmissionDetailsOpen(true)
                              }}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDeleteSubmission(submission.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      
      {/* KYC Submission Details Dialog */}
      <KYCSubmissionDetails
        submission={selectedSubmission}
        open={isSubmissionDetailsOpen}
        onOpenChange={setIsSubmissionDetailsOpen}
      />
    </div>
  )
}

export default KYCManagement
