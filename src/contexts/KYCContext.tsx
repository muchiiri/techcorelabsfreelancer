import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { toast } from 'sonner'
import { kycRequestService, kycSubmissionService } from '@/services/database'
import type { KYCRequest, KYCSubmission, KYCRequestCreate, KYCSubmissionCreate } from '@/types'
import { withSupabaseAuth } from '@/utils/supabase-auth-helper'

interface KYCContextType {
  // State
  kycRequests: KYCRequest[]
  kycSubmissions: KYCSubmission[]
  loading: boolean
  
  // KYC Request operations
  createKYCRequest: (requestData: KYCRequestCreate, generatedBy: string) => Promise<KYCRequest>
  getKYCRequestByToken: (token: string) => Promise<KYCRequest | null>
  getKYCRequestsByClient: (clientId: string) => Promise<KYCRequest[]>
  updateKYCRequestStatus: (id: string, status: 'pending' | 'submitted' | 'reviewed' | 'approved' | 'rejected') => Promise<void>
  deleteKYCRequest: (id: string) => Promise<void>
  
  // KYC Submission operations
  createKYCSubmission: (submissionData: KYCSubmissionCreate) => Promise<KYCSubmission>
  getKYCSubmissionByRequestId: (kycRequestId: string) => Promise<KYCSubmission | null>
  getKYCSubmissionsByClient: (clientId: string) => Promise<KYCSubmission[]>
  deleteKYCSubmission: (id: string) => Promise<void>
  
  // Utility functions
  getKYCStats: () => Promise<{
    total: number
    pending: number
    submitted: number
    reviewed: number
    approved: number
    rejected: number
  }>
  refreshData: () => Promise<void>
}

const KYCContext = createContext<KYCContextType | undefined>(undefined)

export const useKYC = () => {
  const context = useContext(KYCContext)
  if (!context) {
    throw new Error('useKYC must be used within a KYCProvider')
  }
  return context
}

interface KYCProviderProps {
  children: ReactNode
}

export const KYCProvider: React.FC<KYCProviderProps> = ({ children }) => {
  const [kycRequests, setKYCRequests] = useState<KYCRequest[]>([])
  const [kycSubmissions, setKYCSubmissions] = useState<KYCSubmission[]>([])
  const [loading, setLoading] = useState(true)

  // Load all KYC data
  const loadData = async () => {
    try {
      setLoading(true)
      
      const [requestsData, submissionsData] = await Promise.all([
        withSupabaseAuth(() => kycRequestService.getAll()),
        withSupabaseAuth(() => kycSubmissionService.getAll())
      ])
      
      setKYCRequests(requestsData)
      setKYCSubmissions(submissionsData)
    } catch (error) {
      console.error('Error loading KYC data:', error)
      toast.error('Failed to load KYC data')
    } finally {
      setLoading(false)
    }
  }

  // Load data on mount
  useEffect(() => {
    loadData()
  }, [])

  // KYC Request operations
  const createKYCRequest = async (requestData: KYCRequestCreate, generatedBy: string): Promise<KYCRequest> => {
    try {
      const newRequest = await withSupabaseAuth(() => kycRequestService.create(requestData, generatedBy))
      setKYCRequests(prev => [newRequest, ...prev])
      toast.success('KYC request created successfully')
      return newRequest
    } catch (error) {
      console.error('Error creating KYC request:', error)
      toast.error('Failed to create KYC request')
      throw error
    }
  }

  const getKYCRequestByToken = async (token: string): Promise<KYCRequest | null> => {
    try {
      return await kycRequestService.getByToken(token)
    } catch (error) {
      console.error('Error fetching KYC request by token:', error)
      throw error
    }
  }

  const getKYCRequestsByClient = async (clientId: string): Promise<KYCRequest[]> => {
    try {
      return await kycRequestService.getByClientId(clientId)
    } catch (error) {
      console.error('Error fetching KYC requests by client:', error)
      throw error
    }
  }

  const updateKYCRequestStatus = async (id: string, status: 'pending' | 'submitted' | 'reviewed' | 'approved' | 'rejected'): Promise<void> => {
    try {
      const updatedRequest = await kycRequestService.updateStatus(id, status)
      setKYCRequests(prev => prev.map(req => req.id === id ? updatedRequest : req))
      toast.success('KYC request status updated')
    } catch (error) {
      console.error('Error updating KYC request status:', error)
      toast.error('Failed to update KYC request status')
      throw error
    }
  }

  const deleteKYCRequest = async (id: string): Promise<void> => {
    try {
      await kycRequestService.delete(id)
      setKYCRequests(prev => prev.filter(req => req.id !== id))
      toast.success('KYC request deleted')
    } catch (error) {
      console.error('Error deleting KYC request:', error)
      toast.error('Failed to delete KYC request')
      throw error
    }
  }

  // KYC Submission operations
  const createKYCSubmission = async (submissionData: KYCSubmissionCreate): Promise<KYCSubmission> => {
    try {
      const newSubmission = await kycSubmissionService.create(submissionData)
      setKYCSubmissions(prev => [newSubmission, ...prev])
      
      // Update the corresponding KYC request status to 'submitted'
      await updateKYCRequestStatus(submissionData.kycRequestId, 'submitted')
      
      toast.success('KYC form submitted successfully')
      return newSubmission
    } catch (error) {
      console.error('Error creating KYC submission:', error)
      toast.error('Failed to submit KYC form')
      throw error
    }
  }

  const getKYCSubmissionByRequestId = async (kycRequestId: string): Promise<KYCSubmission | null> => {
    try {
      return await kycSubmissionService.getByKYCRequestId(kycRequestId)
    } catch (error) {
      console.error('Error fetching KYC submission by request ID:', error)
      throw error
    }
  }

  const getKYCSubmissionsByClient = async (clientId: string): Promise<KYCSubmission[]> => {
    try {
      return await kycSubmissionService.getByClientId(clientId)
    } catch (error) {
      console.error('Error fetching KYC submissions by client:', error)
      throw error
    }
  }

  const deleteKYCSubmission = async (id: string): Promise<void> => {
    try {
      await kycSubmissionService.delete(id)
      setKYCSubmissions(prev => prev.filter(sub => sub.id !== id))
      toast.success('KYC submission deleted')
    } catch (error) {
      console.error('Error deleting KYC submission:', error)
      toast.error('Failed to delete KYC submission')
      throw error
    }
  }

  // Utility functions
  const getKYCStats = async () => {
    try {
      return await kycRequestService.getStats()
    } catch (error) {
      console.error('Error fetching KYC stats:', error)
      throw error
    }
  }

  const refreshData = async (): Promise<void> => {
    await loadData()
  }

  const contextValue: KYCContextType = {
    // State
    kycRequests,
    kycSubmissions,
    loading,
    
    // KYC Request operations
    createKYCRequest,
    getKYCRequestByToken,
    getKYCRequestsByClient,
    updateKYCRequestStatus,
    deleteKYCRequest,
    
    // KYC Submission operations
    createKYCSubmission,
    getKYCSubmissionByRequestId,
    getKYCSubmissionsByClient,
    deleteKYCSubmission,
    
    // Utility functions
    getKYCStats,
    refreshData
  }

  return (
    <KYCContext.Provider value={contextValue}>
      {children}
    </KYCContext.Provider>
  )
}
