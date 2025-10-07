import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { ContactMessage, ScheduledCall, MessageStatus, CallStatus } from '@/types';
import { messageService, callService } from '@/services/database';
import { useToast } from '@/hooks/use-toast';

interface ContactContextType {
  messages: ContactMessage[];
  calls: ScheduledCall[];
  loading: boolean;
  addMessage: (messageData: Omit<ContactMessage, 'id' | 'status' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  addCall: (callData: Omit<ScheduledCall, 'id' | 'status' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateMessageStatus: (id: string, status: MessageStatus) => Promise<void>;
  updateCallStatus: (id: string, status: CallStatus) => Promise<void>;
  deleteMessage: (id: string) => Promise<void>;
  deleteCall: (id: string) => Promise<void>;
  getMessagesByStatus: (status: MessageStatus) => ContactMessage[];
  getCallsByStatus: (status: CallStatus) => ScheduledCall[];
}

const ContactContext = createContext<ContactContextType | undefined>(undefined);

export const useContact = () => {
  const context = useContext(ContactContext);
  if (context === undefined) {
    throw new Error('useContact must be used within a ContactProvider');
  }
  return context;
};

interface ContactProviderProps {
  children: ReactNode;
}

export const ContactProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { toast } = useToast();
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [calls, setCalls] = useState<ScheduledCall[]>([]);
  const [loading, setLoading] = useState(true);

  // Helper function to map database message to frontend type
  const mapMessageFromDb = (dbMessage: any): ContactMessage => ({
    id: dbMessage.id,
    name: dbMessage.name,
    email: dbMessage.email,
    company: dbMessage.company || undefined,
    message: dbMessage.message,
    status: dbMessage.status as MessageStatus,
    createdAt: dbMessage.created_at,
    updatedAt: dbMessage.updated_at,
  });

  // Helper function to map database call to frontend type
  const mapCallFromDb = (dbCall: any): ScheduledCall => ({
    id: dbCall.id,
    name: dbCall.name,
    email: dbCall.email,
    company: dbCall.company || undefined,
    phone: dbCall.phone || undefined,
    preferredDate: dbCall.preferred_date,
    preferredTime: dbCall.preferred_time,
    message: dbCall.message || undefined,
    status: dbCall.status as CallStatus,
    createdAt: dbCall.created_at,
    updatedAt: dbCall.updated_at,
  });

  // Load data on mount
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [messagesData, callsData] = await Promise.all([
        messageService.getAll(),
        callService.getAll()
      ]);
      
      setMessages(messagesData.map(mapMessageFromDb));
      setCalls(callsData.map(mapCallFromDb));
    } catch (error) {
      console.error('Error loading contact data:', error);
      toast({
        title: "Error loading data",
        description: "Failed to load messages and calls. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const addMessage = async (messageData: Omit<ContactMessage, 'id' | 'status' | 'createdAt' | 'updatedAt'>) => {
    try {
      const dbMessage = await messageService.create({
        name: messageData.name,
        email: messageData.email,
        company: messageData.company || null,
        message: messageData.message,
        status: 'new',
      });
      
      const newMessage = mapMessageFromDb(dbMessage);
      setMessages(prev => [newMessage, ...prev]);
      
      toast({
        title: "Message received",
        description: "Contact message has been saved successfully",
      });
    } catch (error) {
      console.error('Error adding message:', error);
      toast({
        title: "Error saving message",
        description: "Failed to save contact message",
        variant: "destructive",
      });
      throw error;
    }
  };

  const addCall = async (callData: Omit<ScheduledCall, 'id' | 'status' | 'createdAt' | 'updatedAt'>) => {
    try {
      const dbCall = await callService.create({
        name: callData.name,
        email: callData.email,
        company: callData.company || null,
        phone: callData.phone || null,
        preferred_date: callData.preferredDate,
        preferred_time: callData.preferredTime,
        message: callData.message || null,
        status: 'scheduled',
      });
      
      const newCall = mapCallFromDb(dbCall);
      setCalls(prev => [newCall, ...prev]);
      
      toast({
        title: "Call scheduled",
        description: "Call has been scheduled successfully",
      });
    } catch (error) {
      console.error('Error adding call:', error);
      toast({
        title: "Error scheduling call",
        description: "Failed to schedule call",
        variant: "destructive",
      });
      throw error;
    }
  };

  const updateMessageStatus = async (id: string, status: MessageStatus) => {
    try {
      const dbMessage = await messageService.updateStatus(id, status);
      const updatedMessage = mapMessageFromDb(dbMessage);
      
      setMessages(prev => prev.map(msg => 
        msg.id === id ? updatedMessage : msg
      ));
      
      toast({
        title: "Message updated",
        description: `Message status changed to ${status}`,
      });
    } catch (error) {
      console.error('Error updating message status:', error);
      toast({
        title: "Error updating message",
        description: "Failed to update message status",
        variant: "destructive",
      });
      throw error;
    }
  };

  const updateCallStatus = async (id: string, status: CallStatus) => {
    try {
      const dbCall = await callService.updateStatus(id, status);
      const updatedCall = mapCallFromDb(dbCall);
      
      setCalls(prev => prev.map(call => 
        call.id === id ? updatedCall : call
      ));
      
      toast({
        title: "Call updated",
        description: `Call status changed to ${status}`,
      });
    } catch (error) {
      console.error('Error updating call status:', error);
      toast({
        title: "Error updating call",
        description: "Failed to update call status",
        variant: "destructive",
      });
      throw error;
    }
  };

  const deleteMessage = async (id: string) => {
    try {
      await messageService.delete(id);
      setMessages(prev => prev.filter(msg => msg.id !== id));
      
      toast({
        title: "Message deleted",
        description: "Contact message has been deleted successfully",
      });
    } catch (error) {
      console.error('Error deleting message:', error);
      toast({
        title: "Error deleting message",
        description: "Failed to delete contact message",
        variant: "destructive",
      });
      throw error;
    }
  };

  const deleteCall = async (id: string) => {
    try {
      await callService.delete(id);
      setCalls(prev => prev.filter(call => call.id !== id));
      
      toast({
        title: "Call deleted",
        description: "Scheduled call has been deleted successfully",
      });
    } catch (error) {
      console.error('Error deleting call:', error);
      toast({
        title: "Error deleting call",
        description: "Failed to delete scheduled call",
        variant: "destructive",
      });
      throw error;
    }
  };

  const getMessagesByStatus = (status: MessageStatus): ContactMessage[] => {
    return messages.filter(msg => msg.status === status);
  };

  const getCallsByStatus = (status: CallStatus): ScheduledCall[] => {
    return calls.filter(call => call.status === status);
  };

  const value: ContactContextType = {
    messages,
    calls,
    loading,
    addMessage,
    addCall,
    updateMessageStatus,
    updateCallStatus,
    deleteMessage,
    deleteCall,
    getMessagesByStatus,
    getCallsByStatus
  };

  return (
    <ContactContext.Provider value={value}>
      {children}
    </ContactContext.Provider>
  );
};
