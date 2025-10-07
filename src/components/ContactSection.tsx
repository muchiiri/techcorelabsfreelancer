import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useContact } from '@/contexts/ContactContext';
import { useSettings } from '@/contexts/SettingsContext';
import { 
  Mail, 
  Phone, 
  MapPin, 
  Clock, 
  Send, 
  Calendar,
  CheckCircle
} from 'lucide-react';

export const ContactSection: React.FC = () => {
  const { toast } = useToast();
  const { addMessage, addCall } = useContact();
  const { companySettings } = useSettings();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isBookingCall, setIsBookingCall] = useState(false);
  const [isCallModalOpen, setIsCallModalOpen] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    message: ''
  });
  
  const [callData, setCallData] = useState({
    name: '',
    email: '',
    company: '',
    phone: '',
    preferredDate: '',
    preferredTime: '',
    message: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      await addMessage({
        name: formData.name,
        email: formData.email,
        company: formData.company || undefined,
        message: formData.message
      });
      
      setFormData({
        name: '',
        email: '',
        company: '',
        message: ''
      });
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const handleCallBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsBookingCall(true);
    
    try {
      await addCall({
        name: callData.name,
        email: callData.email,
        company: callData.company || undefined,
        phone: callData.phone || undefined,
        preferredDate: callData.preferredDate,
        preferredTime: callData.preferredTime,
        message: callData.message || undefined
      });
      
      setCallData({
        name: '',
        email: '',
        company: '',
        phone: '',
        preferredDate: '',
        preferredTime: '',
        message: ''
      });
      
      setIsCallModalOpen(false);
    } catch (error) {
      console.error('Error booking call:', error);
    } finally {
      setIsBookingCall(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };
  
  const handleCallInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setCallData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  return (
    <section id="contact" className="py-24 px-6 bg-muted/30">
      <div className="container mx-auto max-w-7xl">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
            Let's{' '}
            <span style={{ color: '#4fb9bc' }}>
              Connect
            </span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Ready to transform your ideas into reality? Get in touch with our team of experts
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Contact Form */}
          <div className="space-y-8">
            <div>
              <h3 className="text-2xl font-bold text-foreground mb-4">Send us a message</h3>
              <p className="text-muted-foreground">
                Fill out the form below and we'll get back to you within 24 hours.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-foreground mb-2">
                    Full Name *
                  </label>
                  <Input
                    id="name"
                    name="name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full"
                    placeholder="Your full name"
                  />
                </div>
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-foreground mb-2">
                    Email Address *
                  </label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full"
                    placeholder="your@email.com"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="company" className="block text-sm font-medium text-foreground mb-2">
                  Company
                </label>
                <Input
                  id="company"
                  name="company"
                  type="text"
                  value={formData.company}
                  onChange={handleInputChange}
                  className="w-full"
                  placeholder="Your company name"
                />
              </div>

              <div>
                <label htmlFor="message" className="block text-sm font-medium text-foreground mb-2">
                  Project Details *
                </label>
                <Textarea
                  id="message"
                  name="message"
                  required
                  value={formData.message}
                  onChange={handleInputChange}
                  rows={6}
                  className="w-full"
                  placeholder="Tell us about your project, timeline, and requirements..."
                />
              </div>

              <Button 
                type="submit" 
                className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    Send Message
                  </>
                )}
              </Button>
            </form>

            {/* Schedule Call */}
            <div className="p-6 rounded-2xl bg-gradient-to-r from-orange-500/10 to-blue-500/10 border border-orange-500/20">
              <div className="flex items-center gap-3 mb-3">
                <Calendar className="w-5 h-5 text-orange-500" />
                <h4 className="text-lg font-semibold text-foreground">Schedule a Call</h4>
              </div>
              <p className="text-muted-foreground mb-4">
                Prefer to talk directly? Schedule a 30-minute consultation call with our team.
              </p>
              <Dialog open={isCallModalOpen} onOpenChange={setIsCallModalOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="border-orange-500/20 text-orange-500 hover:bg-orange-500/5">
                    <Calendar className="w-4 h-4 mr-2" />
                    Book a Call
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[500px]">
                  <DialogHeader>
                    <DialogTitle>Schedule a Call</DialogTitle>
                    <DialogDescription>
                      Book a 30-minute consultation call with our team. We'll discuss your project requirements and how we can help.
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleCallBooking} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="call-name">Full Name *</Label>
                        <Input
                          id="call-name"
                          name="name"
                          value={callData.name}
                          onChange={handleCallInputChange}
                          required
                          placeholder="Your full name"
                        />
                      </div>
                      <div>
                        <Label htmlFor="call-email">Email *</Label>
                        <Input
                          id="call-email"
                          name="email"
                          type="email"
                          value={callData.email}
                          onChange={handleCallInputChange}
                          required
                          placeholder="your@email.com"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="call-company">Company</Label>
                        <Input
                          id="call-company"
                          name="company"
                          value={callData.company}
                          onChange={handleCallInputChange}
                          placeholder="Your company"
                        />
                      </div>
                      <div>
                        <Label htmlFor="call-phone">Phone</Label>
                        <Input
                          id="call-phone"
                          name="phone"
                          type="tel"
                          value={callData.phone}
                          onChange={handleCallInputChange}
                          placeholder="Your phone number"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="call-date">Preferred Date *</Label>
                        <Input
                          id="call-date"
                          name="preferredDate"
                          type="date"
                          value={callData.preferredDate}
                          onChange={handleCallInputChange}
                          required
                          min={new Date().toISOString().split('T')[0]}
                        />
                      </div>
                      <div>
                        <Label htmlFor="call-time">Preferred Time *</Label>
                        <Input
                          id="call-time"
                          name="preferredTime"
                          type="time"
                          value={callData.preferredTime}
                          onChange={handleCallInputChange}
                          required
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="call-message">Message</Label>
                      <Textarea
                        id="call-message"
                        name="message"
                        value={callData.message}
                        onChange={handleCallInputChange}
                        rows={3}
                        placeholder="Tell us about your project or what you'd like to discuss..."
                      />
                    </div>
                    <div className="flex gap-3 pt-4">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setIsCallModalOpen(false)}
                        className="flex-1"
                      >
                        Cancel
                      </Button>
                      <Button
                        type="submit"
                        disabled={isBookingCall}
                        className="flex-1 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700"
                      >
                        {isBookingCall ? (
                          <>
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                            Booking...
                          </>
                        ) : (
                          <>
                            <Calendar className="w-4 h-4 mr-2" />
                            Book Call
                          </>
                        )}
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          {/* Contact Information */}
          <div className="space-y-8">
            <div>
              <h3 className="text-2xl font-bold text-foreground mb-4">Get in touch</h3>
              <p className="text-muted-foreground">
                Multiple ways to reach us. Choose what works best for you.
              </p>
            </div>

            <div className="space-y-6">
              <div className="flex items-start gap-4 p-6 rounded-2xl bg-card/50 backdrop-blur-sm border border-border/50">
                <div className="p-3 rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 text-white">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-semibold text-foreground mb-1">Email Us</h4>
                  <p className="text-muted-foreground text-sm mb-2">Send us an email anytime</p>
                  <a href={`mailto:${companySettings.email}`} className="text-orange-500 hover:text-orange-600 font-medium">
                    {companySettings.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4 p-6 rounded-2xl bg-card/50 backdrop-blur-sm border border-border/50">
                <div className="p-3 rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 text-white">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-semibold text-foreground mb-1">Call Us</h4>
                  <p className="text-muted-foreground text-sm mb-2">Mon-Fri, 9AM-6PM EST</p>
                  <a href={`tel:${companySettings.phone.replace(/[^+\d]/g, '')}`} className="text-orange-500 hover:text-orange-600 font-medium">
                    {companySettings.phone}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4 p-6 rounded-2xl bg-card/50 backdrop-blur-sm border border-border/50">
                <div className="p-3 rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 text-white">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-semibold text-foreground mb-1">Visit Us</h4>
                  <p className="text-muted-foreground text-sm mb-2">Our headquarters</p>
                  <address className="text-orange-500 not-italic">
                    {companySettings.address}<br />
                    {companySettings.city}, {companySettings.state} {companySettings.zipCode}<br />
                    {companySettings.country}
                  </address>
                </div>
              </div>

              <div className="flex items-start gap-4 p-6 rounded-2xl bg-card/50 backdrop-blur-sm border border-border/50">
                <div className="p-3 rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 text-white">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-semibold text-foreground mb-1">Response Time</h4>
                  <p className="text-muted-foreground text-sm mb-2">We're quick to respond</p>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-green-600 font-medium">&lt; 24 hours guaranteed</span>
                  </div>
                </div>
              </div>
            </div>


          </div>
        </div>
      </div>
    </section>
  );
};