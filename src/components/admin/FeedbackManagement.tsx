import React, { useState, useEffect } from 'react'
import { 
  Star, 
  Eye, 
  Trash2, 
  Filter, 
  Search, 
  Calendar,
  Mail,
  User,
  MessageSquare,
  TrendingUp,
  BarChart3
} from 'lucide-react'
import { feedbackService } from '@/services/database'
import type { CustomerFeedback } from '@/services/database'

interface FeedbackStats {
  total: number
  new: number
  reviewed: number
  addressed: number
  archived: number
  averageRating: number
}

export default function FeedbackManagement() {
  const [feedback, setFeedback] = useState<CustomerFeedback[]>([])
  const [stats, setStats] = useState<FeedbackStats>({
    total: 0,
    new: 0,
    reviewed: 0,
    addressed: 0,
    archived: 0,
    averageRating: 0
  })
  const [loading, setLoading] = useState(true)
  const [selectedFeedback, setSelectedFeedback] = useState<CustomerFeedback | null>(null)
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null)

  useEffect(() => {
    loadFeedback()
    loadStats()
  }, [])

  const loadFeedback = async () => {
    try {
      setLoading(true)
      const data = await feedbackService.getAll()
      setFeedback(data)
    } catch (error) {
      console.error('Error loading feedback:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadStats = async () => {
    try {
      const statsData = await feedbackService.getStats()
      setStats(statsData)
    } catch (error) {
      console.error('Error loading stats:', error)
    }
  }

  const handleStatusChange = async (id: string, status: 'new' | 'reviewed' | 'addressed' | 'archived') => {
    try {
      await feedbackService.updateStatus(id, status)
      await loadFeedback()
      await loadStats()
      if (selectedFeedback?.id === id) {
        const updated = await feedbackService.getById(id)
        setSelectedFeedback(updated)
      }
    } catch (error) {
      console.error('Error updating status:', error)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await feedbackService.delete(id)
      await loadFeedback()
      await loadStats()
      setShowDeleteConfirm(null)
      if (selectedFeedback?.id === id) {
        setSelectedFeedback(null)
      }
    } catch (error) {
      console.error('Error deleting feedback:', error)
    }
  }

  const filteredFeedback = feedback.filter(item => {
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter
    const matchesSearch = !searchTerm || 
      item.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.liked_most?.toLowerCase().includes(searchTerm.toLowerCase())
    
    return matchesStatus && matchesSearch
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'new': return 'bg-blue-100 text-blue-800'
      case 'reviewed': return 'bg-yellow-100 text-yellow-800'
      case 'addressed': return 'bg-green-100 text-green-800'
      case 'archived': return 'bg-gray-100 text-gray-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const renderStars = (rating: number, size = 'w-4 h-4') => {
    return (
      <div className="flex space-x-1">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((star) => (
          <Star
            key={star}
            className={`${size} ${
              star <= rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
            }`}
          />
        ))}
      </div>
    )
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Customer Feedback</h1>
          <p className="text-muted-foreground">Manage and review customer feedback submissions</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
        <div className="bg-card border border-border p-4 rounded-lg shadow-sm">
          <div className="flex items-center">
            <MessageSquare className="w-8 h-8 text-primary" />
            <div className="ml-3">
              <p className="text-sm font-medium text-muted-foreground">Total</p>
              <p className="text-2xl font-bold text-foreground">{stats.total}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-card border border-border p-4 rounded-lg shadow-sm">
          <div className="flex items-center">
            <div className="w-3 h-3 bg-blue-500 rounded-full mr-2"></div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">New</p>
              <p className="text-2xl font-bold text-blue-600">{stats.new}</p>
            </div>
          </div>
        </div>

        <div className="bg-card border border-border p-4 rounded-lg shadow-sm">
          <div className="flex items-center">
            <div className="w-3 h-3 bg-yellow-500 rounded-full mr-2"></div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Reviewed</p>
              <p className="text-2xl font-bold text-yellow-600">{stats.reviewed}</p>
            </div>
          </div>
        </div>

        <div className="bg-card border border-border p-4 rounded-lg shadow-sm">
          <div className="flex items-center">
            <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Addressed</p>
              <p className="text-2xl font-bold text-green-600">{stats.addressed}</p>
            </div>
          </div>
        </div>

        <div className="bg-card border border-border p-4 rounded-lg shadow-sm">
          <div className="flex items-center">
            <div className="w-3 h-3 bg-gray-500 rounded-full mr-2"></div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Archived</p>
              <p className="text-2xl font-bold text-gray-600">{stats.archived}</p>
            </div>
          </div>
        </div>

        <div className="bg-card border border-border p-4 rounded-lg shadow-sm">
          <div className="flex items-center">
            <TrendingUp className="w-8 h-8 text-green-600" />
            <div className="ml-3">
              <p className="text-sm font-medium text-muted-foreground">Avg Rating</p>
              <p className="text-2xl font-bold text-foreground">{stats.averageRating}/10</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="bg-card border border-border p-4 rounded-lg shadow-sm">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <input
                type="text"
                placeholder="Search feedback..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 w-full border border-input bg-background text-foreground rounded-md focus:outline-none focus:ring-2 focus:ring-ring placeholder:text-muted-foreground"
              />
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-muted-foreground" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border border-input bg-background text-foreground rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="all">All Status</option>
              <option value="new">New</option>
              <option value="reviewed">Reviewed</option>
              <option value="addressed">Addressed</option>
              <option value="archived">Archived</option>
            </select>
          </div>
        </div>
      </div>

      {/* Feedback List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* List View */}
        <div className="bg-card border border-border rounded-lg shadow-sm">
          <div className="p-4 border-b border-border">
            <h2 className="text-lg font-semibold text-foreground">
              Feedback List ({filteredFeedback.length})
            </h2>
          </div>
          <div className="max-h-96 overflow-y-auto">
            {filteredFeedback.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">
                <MessageSquare className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
                <p>No feedback found</p>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {filteredFeedback.map((item) => (
                  <div
                    key={item.id}
                    className={`p-4 hover:bg-accent/50 cursor-pointer ${
                      selectedFeedback?.id === item.id ? 'bg-accent border-l-4 border-primary' : ''
                    }`}
                    onClick={() => setSelectedFeedback(item)}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          {item.first_name || item.last_name ? (
                            <span className="font-medium text-foreground">
                              {item.first_name} {item.last_name}
                            </span>
                          ) : (
                            <span className="text-muted-foreground italic">Anonymous</span>
                          )}
                          {item.email && (
                            <span className="text-sm text-muted-foreground">({item.email})</span>
                          )}
                        </div>
                        <div className="flex items-center space-x-2 mb-2">
                          {renderStars(item.overall_experience)}
                          <span className="text-sm text-muted-foreground">
                            {item.overall_experience}/10
                          </span>
                        </div>
                      </div>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(item.status)}`}>
                        {item.status}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                      {item.liked_most}
                    </p>
                    <div className="flex justify-between items-center text-xs text-muted-foreground">
                      <span>{formatDate(item.created_at)}</span>
                      <div className="flex space-x-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            setSelectedFeedback(item)
                          }}
                          className="text-primary hover:text-primary/80"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            setShowDeleteConfirm(item.id)
                          }}
                          className="text-destructive hover:text-destructive/80"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Detail View */}
        <div className="bg-card border border-border rounded-lg shadow-sm">
          <div className="p-4 border-b border-border">
            <h2 className="text-lg font-semibold text-foreground">Feedback Details</h2>
          </div>
          <div className="p-4">
            {selectedFeedback ? (
              <div className="space-y-6">
                {/* Customer Info */}
                <div>
                  <h3 className="text-sm font-medium text-foreground mb-2">Customer Information</h3>
                  <div className="bg-muted/50 p-3 rounded-md space-y-2">
                    <div className="flex items-center">
                      <User className="w-4 h-4 text-muted-foreground mr-2" />
                      <span className="text-sm">
                        {selectedFeedback.first_name || selectedFeedback.last_name 
                          ? `${selectedFeedback.first_name || ''} ${selectedFeedback.last_name || ''}`.trim()
                          : 'Anonymous'
                        }
                      </span>
                    </div>
                    {selectedFeedback.email && (
                      <div className="flex items-center">
                        <Mail className="w-4 h-4 text-muted-foreground mr-2" />
                        <span className="text-sm">{selectedFeedback.email}</span>
                      </div>
                    )}
                    <div className="flex items-center">
                      <Calendar className="w-4 h-4 text-muted-foreground mr-2" />
                      <span className="text-sm">{formatDate(selectedFeedback.created_at)}</span>
                    </div>
                  </div>
                </div>

                {/* Overall Rating */}
                <div>
                  <h3 className="text-sm font-medium text-foreground mb-2">Overall Experience</h3>
                  <div className="flex items-center space-x-2">
                    {renderStars(selectedFeedback.overall_experience, 'w-5 h-5')}
                    <span className="text-lg font-semibold text-foreground">
                      {selectedFeedback.overall_experience}/10
                    </span>
                  </div>
                </div>

                {/* What they liked */}
                <div>
                  <h3 className="text-sm font-medium text-foreground mb-2">What they liked most</h3>
                  <p className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-md">
                    {selectedFeedback.liked_most}
                  </p>
                </div>

                {/* Services Used */}
                {selectedFeedback.services_used && selectedFeedback.services_used.length > 0 && (
                  <div>
                    <h3 className="text-sm font-medium text-foreground mb-2">Services Used & Ratings</h3>
                    <div className="space-y-2">
                      {selectedFeedback.services_used.map((service) => (
                        <div key={service} className="flex justify-between items-center bg-muted/50 p-2 rounded">
                          <span className="text-sm text-foreground">{service}</span>
                          <div className="flex items-center space-x-1">
                            {renderStars(selectedFeedback.service_ratings?.[service] || 0)}
                            <span className="text-sm text-muted-foreground ml-1">
                              {selectedFeedback.service_ratings?.[service] || 0}/10
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Improvement Area */}
                {selectedFeedback.improvement_area && (
                  <div>
                    <h3 className="text-sm font-medium text-foreground mb-2">Improvement Area</h3>
                    <p className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-md">
                      {selectedFeedback.improvement_area}
                    </p>
                  </div>
                )}

                {/* Status Management */}
                <div>
                  <h3 className="text-sm font-medium text-foreground mb-2">Status</h3>
                  <div className="flex space-x-2">
                    {['new', 'reviewed', 'addressed', 'archived'].map((status) => (
                      <button
                        key={status}
                        onClick={() => handleStatusChange(selectedFeedback.id, status as any)}
                        className={`px-3 py-1 text-xs font-medium rounded-full transition-colors ${
                          selectedFeedback.status === status
                            ? getStatusColor(status)
                            : 'bg-muted text-muted-foreground hover:bg-muted/80'
                        }`}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <MessageSquare className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
                <p>Select a feedback item to view details</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-card border border-border rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-foreground mb-2">Delete Feedback</h3>
            <p className="text-muted-foreground mb-4">
              Are you sure you want to delete this feedback? This action cannot be undone.
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowDeleteConfirm(null)}
                className="px-4 py-2 text-foreground border border-input bg-background rounded-md hover:bg-accent hover:text-accent-foreground"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(showDeleteConfirm)}
                className="px-4 py-2 bg-destructive text-destructive-foreground rounded-md hover:bg-destructive/90"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
