import React, { useState } from 'react'
import { Star, CheckCircle, AlertCircle } from 'lucide-react'
import { feedbackService } from '@/services/database'
import type { CustomerFeedbackInsert } from '@/services/database'

interface FeedbackFormProps {
  onSubmitSuccess?: () => void
}

const services = [
  'Web Development',
  'Mobile App Development',
  'UI/UX Design',
  'Digital Marketing',
  'SEO Optimization',
  'Consulting',
  'Technical Support',
  'Other'
]

const improvementAreas = [
  'Communication',
  'Project Timeline',
  'Technical Quality',
  'Customer Service',
  'Pricing',
  'Documentation',
  'Follow-up Support',
  'Other'
]

export default function FeedbackForm({ onSubmitSuccess }: FeedbackFormProps) {
  const [currentStep, setCurrentStep] = useState(1)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    overallExperience: 0,
    likedMost: '',
    servicesUsed: [] as string[],
    serviceRatings: {} as Record<string, number>,
    improvementArea: ''
  })

  const totalSteps = 4

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleServiceToggle = (service: string) => {
    setFormData(prev => {
      const newServicesUsed = prev.servicesUsed.includes(service)
        ? prev.servicesUsed.filter(s => s !== service)
        : [...prev.servicesUsed, service]
      
      // Remove rating if service is unchecked
      const newServiceRatings = { ...prev.serviceRatings }
      if (!newServicesUsed.includes(service)) {
        delete newServiceRatings[service]
      }
      
      return {
        ...prev,
        servicesUsed: newServicesUsed,
        serviceRatings: newServiceRatings
      }
    })
  }

  const handleServiceRating = (service: string, rating: number) => {
    setFormData(prev => ({
      ...prev,
      serviceRatings: {
        ...prev.serviceRatings,
        [service]: rating
      }
    }))
  }

  const handleStarRating = (rating: number, field: 'overallExperience' | string) => {
    if (field === 'overallExperience') {
      handleInputChange('overallExperience', rating)
    } else {
      handleServiceRating(field, rating)
    }
  }

  const renderStars = (rating: number, onRate: (rating: number) => void, size = 'w-6 h-6') => {
    return (
      <div className="flex space-x-1">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onRate(star)}
            className={`${size} transition-colors duration-200 ${
              star <= rating
                ? 'text-yellow-400 hover:text-yellow-500'
                : 'text-gray-300 hover:text-gray-400'
            }`}
          >
            <Star className="w-full h-full fill-current" />
          </button>
        ))}
      </div>
    )
  }

  const canProceedToNext = () => {
    switch (currentStep) {
      case 1:
        return formData.overallExperience > 0
      case 2:
        return formData.likedMost.trim().length > 0
      case 3:
        return formData.servicesUsed.length > 0 && 
               formData.servicesUsed.every(service => formData.serviceRatings[service] > 0)
      case 4:
        return formData.improvementArea.length > 0
      default:
        return false
    }
  }

  const handleSubmit = async () => {
    if (!canProceedToNext()) return

    setIsSubmitting(true)
    setSubmitStatus('idle')

    try {
      const feedbackData: CustomerFeedbackInsert = {
        first_name: formData.firstName || null,
        last_name: formData.lastName || null,
        email: formData.email || null,
        overall_experience: formData.overallExperience,
        liked_most: formData.likedMost,
        services_used: formData.servicesUsed,
        service_ratings: formData.serviceRatings,
        improvement_area: formData.improvementArea,
        status: 'new'
      }

      await feedbackService.create(feedbackData)
      setSubmitStatus('success')
      onSubmitSuccess?.()
    } catch (error) {
      console.error('Error submitting feedback:', error)
      setSubmitStatus('error')
    } finally {
      setIsSubmitting(false)
    }
  }

  const renderProgressBar = () => (
    <div className="mb-8">
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm font-medium text-foreground">Progress</span>
        <span className="text-sm text-muted-foreground">{currentStep} of {totalSteps}</span>
      </div>
      <div className="w-full bg-secondary rounded-full h-2">
        <div
          className="bg-primary h-2 rounded-full transition-all duration-300"
          style={{ width: `${(currentStep / totalSteps) * 100}%` }}
        />
      </div>
    </div>
  )

  if (submitStatus === 'success') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="bg-card border border-border rounded-lg shadow-lg p-8 max-w-md w-full text-center">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-foreground mb-2">Thank You!</h2>
          <p className="text-muted-foreground mb-6">
            Your feedback has been submitted successfully. We appreciate you taking the time to help us improve our services.
          </p>
          <button
            onClick={() => window.location.href = '/'}
            className="bg-primary text-primary-foreground px-6 py-2 rounded-lg hover:bg-primary/90 transition-colors"
          >
            Return to Home
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="bg-card border border-border rounded-lg shadow-lg p-8 max-w-2xl w-full">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Customer Feedback</h1>
          <p className="text-muted-foreground">Help us improve our services by sharing your experience</p>
        </div>

        {renderProgressBar()}

        {/* Step 1: Overall Experience */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-foreground mb-4">
                How would you rate your overall experience with our services?
              </h2>
              <div className="flex flex-col items-center space-y-4">
                {renderStars(formData.overallExperience, (rating) => handleStarRating(rating, 'overallExperience'), 'w-8 h-8')}
                <div className="text-sm text-muted-foreground">
                  {formData.overallExperience > 0 && (
                    <span>{formData.overallExperience}/10 - {
                      formData.overallExperience <= 3 ? 'Poor' :
                      formData.overallExperience <= 5 ? 'Fair' :
                      formData.overallExperience <= 7 ? 'Good' :
                      formData.overallExperience <= 9 ? 'Very Good' : 'Excellent'
                    }</span>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  First Name (Optional)
                </label>
                <input
                  type="text"
                  value={formData.firstName}
                  onChange={(e) => handleInputChange('firstName', e.target.value)}
                  className="w-full px-3 py-2 border border-input bg-background text-foreground rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring placeholder:text-muted-foreground"
                  placeholder="Your first name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Last Name (Optional)
                </label>
                <input
                  type="text"
                  value={formData.lastName}
                  onChange={(e) => handleInputChange('lastName', e.target.value)}
                  className="w-full px-3 py-2 border border-input bg-background text-foreground rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring placeholder:text-muted-foreground"
                  placeholder="Your last name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Email (Optional)
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  className="w-full px-3 py-2 border border-input bg-background text-foreground rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring placeholder:text-muted-foreground"
                  placeholder="your@email.com"
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 2: What did you like most */}
        {currentStep === 2 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-foreground mb-4">
                What did you like most about our service?
              </h2>
              <textarea
                value={formData.likedMost}
                onChange={(e) => handleInputChange('likedMost', e.target.value)}
                className="w-full px-3 py-2 border border-input bg-background text-foreground rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring placeholder:text-muted-foreground h-32 resize-none"
                placeholder="Tell us what you enjoyed most about working with us..."
                required
              />
            </div>
          </div>
        )}

        {/* Step 3: Services Used and Ratings */}
        {currentStep === 3 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-foreground mb-4">
                Which services did you use? Please rate each one.
              </h2>
              <div className="space-y-4">
                {services.map((service) => (
                  <div key={service} className="border border-border bg-card rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={formData.servicesUsed.includes(service)}
                          onChange={() => handleServiceToggle(service)}
                          className="mr-2 h-4 w-4 text-primary focus:ring-ring border-input rounded"
                        />
                        <span className="text-sm font-medium text-foreground">{service}</span>
                      </label>
                    </div>
                    {formData.servicesUsed.includes(service) && (
                      <div className="mt-2">
                        <div className="flex items-center space-x-2">
                          <span className="text-sm text-muted-foreground">Rate this service:</span>
                          {renderStars(
                            formData.serviceRatings[service] || 0,
                            (rating) => handleServiceRating(service, rating),
                            'w-5 h-5'
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Improvement Area */}
        {currentStep === 4 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-foreground mb-4">
                What area do you think we could improve the most?
              </h2>
              <div className="grid grid-cols-2 gap-3">
                {improvementAreas.map((area) => (
                  <label key={area} className="flex items-center">
                    <input
                      type="radio"
                      name="improvementArea"
                      value={area}
                      checked={formData.improvementArea === area}
                      onChange={(e) => handleInputChange('improvementArea', e.target.value)}
                      className="mr-2 h-4 w-4 text-primary focus:ring-ring border-input"
                    />
                    <span className="text-sm text-foreground">{area}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Error Message */}
        {submitStatus === 'error' && (
          <div className="mt-6 p-4 bg-destructive/10 border border-destructive/20 rounded-md flex items-center">
            <AlertCircle className="w-5 h-5 text-destructive mr-2" />
            <span className="text-destructive">
              There was an error submitting your feedback. Please try again.
            </span>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex justify-between mt-8">
          <button
            onClick={() => setCurrentStep(prev => Math.max(1, prev - 1))}
            disabled={currentStep === 1}
            className="px-6 py-2 border border-input bg-background text-foreground rounded-md hover:bg-accent hover:text-accent-foreground disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>
          
          {currentStep < totalSteps ? (
            <button
              onClick={() => setCurrentStep(prev => prev + 1)}
              disabled={!canProceedToNext()}
              className="px-6 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={!canProceedToNext() || isSubmitting}
              className="px-6 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Submitting...' : 'Submit Feedback'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
