import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { Progress } from '@/components/ui/progress'
import { toast } from 'sonner'
import { ChevronLeft, ChevronRight, CheckCircle, Building, User, Globe, Palette, Target } from 'lucide-react'
import { useKYC } from '@/contexts/KYCContext'
import type { KYCRequest, DomainExtension, HostingPreference } from '@/types'

// Form validation schema
const kycFormSchema = z.object({
  businessName: z.string().min(1, 'Business name is required'),
  primaryContactPerson: z.string().min(1, 'Primary contact person is required'),
  designationRole: z.string().optional(),
  emailAddress: z.string().email('Valid email is required').optional().or(z.literal('')),
  phoneNumber: z.string().optional(),
  physicalAddress: z.string().optional(),
  postalAddress: z.string().optional(),
  socialMediaHandles: z.string().optional(),
  backgroundDescription: z.string().optional(),
  servicesOffered: z.string().optional(),
  achievementsStatistics: z.string().optional(),
  logoUrl: z.string().url('Valid URL required').optional().or(z.literal('')),
  photosUrls: z.string().optional(),
  brandedMaterials: z.string().optional(),
  hasContentStories: z.boolean().default(false),
  contentLinks: z.string().optional(),
  missionStatement: z.string().optional(),
  visionStatement: z.string().optional(),
  coreValues: z.string().optional(),
  preferredDomainName: z.string().optional(),
  preferredDomainExtension: z.enum(['com', 'org', 'net', 'co.ke', 'ac.ke', 'or.ke', 'go.ke', 'other']).default('com'),
  domainExtensionOther: z.string().optional(),
  hostingPreference: z.enum(['techcore_hosted', 'client_hosted', 'third_party']).default('techcore_hosted'),
  hostingCredentials: z.string().optional(),
  pocFullName: z.string().optional(),
  pocPhoneEmail: z.string().optional(),
  pocPositionRole: z.string().optional(),
  hasManagementTeam: z.boolean().default(false),
  managementTeamDetails: z.string().optional(),
  wantsMaintenancePackage: z.boolean().default(false),
  primaryColor: z.string().optional(),
  secondaryColor: z.string().optional(),
  accentColor: z.string().optional(),
  backgroundColor: z.string().optional(),
  visualTheme: z.string().optional(),
  objectives: z.string().optional(),
  additionalNotes: z.string().optional(),
  specialFeatures: z.string().optional()
})

type KYCFormData = z.infer<typeof kycFormSchema>

const STEPS = [
  { id: 1, title: 'Business Information', icon: Building },
  { id: 2, title: 'Contact & Location', icon: User },
  { id: 3, title: 'Domain & Hosting', icon: Globe },
  { id: 4, title: 'Design Preferences', icon: Palette },
  { id: 5, title: 'Objectives & Features', icon: Target }
]

const KYCForm: React.FC = () => {
  const { token } = useParams<{ token: string }>()
  const navigate = useNavigate()
  const { getKYCRequestByToken, createKYCSubmission } = useKYC()
  
  const [currentStep, setCurrentStep] = useState(1)
  const [kycRequest, setKYCRequest] = useState<KYCRequest | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const form = useForm<KYCFormData>({
    resolver: zodResolver(kycFormSchema),
    defaultValues: {
      hasContentStories: false,
      hasManagementTeam: false,
      wantsMaintenancePackage: false,
      preferredDomainExtension: 'com',
      hostingPreference: 'techcore_hosted'
    }
  })

  // Load KYC request on mount
  useEffect(() => {
    const loadKYCRequest = async () => {
      if (!token) {
        toast.error('Invalid KYC link')
        navigate('/')
        return
      }

      try {
        const request = await getKYCRequestByToken(token)
        if (!request) {
          toast.error('KYC request not found or expired')
          navigate('/')
          return
        }

        if (request.status === 'submitted') {
          setSubmitted(true)
        }

        setKYCRequest(request)
      } catch (error) {
        console.error('Error loading KYC request:', error)
        toast.error('Failed to load KYC request')
        navigate('/')
      } finally {
        setLoading(false)
      }
    }

    loadKYCRequest()
  }, [token, getKYCRequestByToken, navigate])

  // Helper function to parse comma-separated strings into arrays
  const parseStringToArray = (value: string | undefined): string[] => {
    if (!value || value.trim() === '') return []
    return value.split(',').map(item => item.trim()).filter(item => item.length > 0)
  }

  // Helper function to parse social media handles from string to object
  const parseSocialMediaHandles = (value: string | undefined): Record<string, string> => {
    if (!value || value.trim() === '') return {}
    
    const handles: Record<string, string> = {}
    const lines = value.split('\n').map(line => line.trim()).filter(line => line.length > 0)
    
    lines.forEach(line => {
      // Parse formats like "Facebook: @yourpage" or "Twitter: @handle"
      const colonMatch = line.match(/^([^:]+):\s*(.+)$/)
      if (colonMatch) {
        const platform = colonMatch[1].trim().toLowerCase()
        const handle = colonMatch[2].trim()
        handles[platform] = handle
      } else {
        // If no colon, treat as a general handle
        handles['general'] = line
      }
    })
    
    return handles
  }

  // Helper function to parse management team details from string to array of objects
  const parseManagementTeamDetails = (value: string | undefined): Array<{name: string, role: string}> => {
    if (!value || value.trim() === '') return []
    
    const teamMembers: Array<{name: string, role: string}> = []
    const lines = value.split('\n').map(line => line.trim()).filter(line => line.length > 0)
    
    lines.forEach(line => {
      // Parse formats like "John Doe - CEO" or "Jane Smith, Manager"
      const dashMatch = line.match(/^([^-]+)\s*-\s*(.+)$/)
      const commaMatch = line.match(/^([^,]+)\s*,\s*(.+)$/)
      
      if (dashMatch) {
        teamMembers.push({
          name: dashMatch[1].trim(),
          role: dashMatch[2].trim()
        })
      } else if (commaMatch) {
        teamMembers.push({
          name: commaMatch[1].trim(),
          role: commaMatch[2].trim()
        })
      } else {
        // If no separator found, treat entire line as name with empty role
        teamMembers.push({
          name: line,
          role: ''
        })
      }
    })
    
    return teamMembers
  }

  const onSubmit = async (data: KYCFormData, event?: React.BaseSyntheticEvent) => {
    console.log('Form submission triggered', { currentStep, event })
    
    // Only allow submission on the last step
    if (currentStep !== STEPS.length) {
      console.log('Preventing submission - not on last step')
      return
    }
    
    if (!kycRequest) return

    try {
      setSubmitting(true)
      
      // Transform string data to expected formats
      const transformedData = {
        ...data,
        // Transform services offered from string to array
        servicesOffered: parseStringToArray(data.servicesOffered),
        
        // Transform social media handles from string to object
        socialMediaHandles: parseSocialMediaHandles(data.socialMediaHandles),
        
        // Transform management team details from string to array of objects
        managementTeamDetails: data.hasManagementTeam 
          ? parseManagementTeamDetails(data.managementTeamDetails)
          : [],
        
        // Transform photos URLs from string to array
        photosUrls: parseStringToArray(data.photosUrls),
        
        // Transform branded materials from string to expected array format
        brandedMaterials: data.brandedMaterials 
          ? [{ name: 'Existing Branded Materials', description: data.brandedMaterials }]
          : undefined,
        
        // Transform core values from string to array
        coreValues: parseStringToArray(data.coreValues),
        
        // Transform objectives from string to array
        objectives: parseStringToArray(data.objectives),
        
        // Transform special features from string to array
        specialFeatures: parseStringToArray(data.specialFeatures),
        
        // Ensure optional fields are properly handled
        contentLinks: undefined, // Not collected in form
        hostingCredentials: undefined // Not collected in form
      }
      
      console.log('Transformed KYC data:', transformedData)
      
      await createKYCSubmission({
        kycRequestId: kycRequest.id,
        ...transformedData
      })

      setSubmitted(true)
      toast.success('KYC form submitted successfully!')
    } catch (error) {
      console.error('Error submitting KYC form:', error)
      toast.error('Failed to submit KYC form')
    } finally {
      setSubmitting(false)
    }
  }

  const nextStep = (e?: React.MouseEvent) => {
    e?.preventDefault()
    console.log('Next step clicked', { currentStep })
    if (currentStep < STEPS.length) {
      setCurrentStep(currentStep + 1)
    }
  }

  const prevStep = (e?: React.MouseEvent) => {
    e?.preventDefault()
    console.log('Previous step clicked', { currentStep })
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const progress = (currentStep / STEPS.length) * 100

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading KYC form...</p>
        </div>
      </div>
    )
  }

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 text-center">
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-foreground mb-2">Yeeay! Form Submitted Successfully!</h2>
            <p className="text-muted-foreground mb-4">
              Thank you for completing the Project Development form. We have received your information and will review it shortly.
            </p>
            <p className="text-sm text-muted-foreground">
              You can now close this window.
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Project Development Form
          </h1>
          {kycRequest?.client && (
            <p className="text-sm text-primary font-medium">
              Howdy, {kycRequest.client.name}
            </p>
          )}
          <p className="text-muted-foreground">
            Please provide the following information to help us create your project
          </p>
        </div>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-gray-700">
              Step {currentStep} of {STEPS.length}
            </span>
            <span className="text-sm text-gray-500">
              {Math.round(progress)}% Complete
            </span>
          </div>
          <Progress value={progress} className="h-2 bg-primary" />
        </div>

        {/* Step Indicators */}
        <div className="flex justify-between mb-8">
          {STEPS.map((step, index) => {
            const StepIcon = step.icon
            const isActive = currentStep === step.id
            const isCompleted = currentStep > step.id
            const isCurrent = index === currentStep - 1
            
            return (
              <div
                key={step.id}
                className={`flex flex-col items-center ${
                  isActive ? 'text-primary' : isCompleted ? 'text-green-600' : 'text-muted-foreground'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    isCurrent
                      ? 'bg-primary text-primary-foreground'
                      : isCompleted
                      ? 'bg-green-600 text-white'
                      : 'bg-muted text-muted-foreground'
                  }`}
                >
                  <StepIcon className="h-5 w-5" />
                </div>
                <span className="text-xs text-center font-medium hidden sm:block">
                  {step.title}
                </span>
              </div>
            )
          })}
        </div>

        {/* Form */}
        <form onSubmit={(e) => {
          console.log('Form onSubmit event triggered', { currentStep })
          if (currentStep !== STEPS.length) {
            e.preventDefault()
            console.log('Preventing form submission - not on last step')
            return false
          }
          return form.handleSubmit(onSubmit)(e)
        }}>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                {React.createElement(STEPS[currentStep - 1].icon, { className: "h-5 w-5 mr-2" })}
                {STEPS[currentStep - 1].title}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Step 1: Business Information */}
              {currentStep === 1 && (
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="businessName">Business/Organization Name *</Label>
                    <Input
                      id="businessName"
                      {...form.register('businessName')}
                      placeholder="Enter your business name"
                    />
                    {form.formState.errors.businessName && (
                      <p className="text-sm text-destructive mt-1">
                        {form.formState.errors.businessName.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="primaryContactPerson">Primary Contact Person *</Label>
                    <Input
                      id="primaryContactPerson"
                      {...form.register('primaryContactPerson')}
                      placeholder="Enter primary contact person name"
                    />
                    {form.formState.errors.primaryContactPerson && (
                      <p className="text-sm text-destructive mt-1">
                        {form.formState.errors.primaryContactPerson.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="designationRole">Designation/Role</Label>
                    <Input
                      id="designationRole"
                      {...form.register('designationRole')}
                      placeholder="e.g., CEO, Manager, Director"
                    />
                  </div>

                  <div>
                    <Label htmlFor="backgroundDescription">Business Background</Label>
                    <Textarea
                      id="backgroundDescription"
                      {...form.register('backgroundDescription')}
                      placeholder="Brief description of your business background and history"
                      rows={4}
                    />
                  </div>

                  <div>
                    <Label htmlFor="servicesOffered">Services/Products Offered</Label>
                    <Textarea
                      id="servicesOffered"
                      {...form.register('servicesOffered')}
                      placeholder="List your services/products separated by commas (e.g., Web Development, Mobile Apps, Digital Marketing, Consulting)"
                      rows={4}
                    />
                  </div>

                  <div>
                    <Label htmlFor="achievementsStatistics">Key Achievements/Statistics</Label>
                    <Textarea
                      id="achievementsStatistics"
                      {...form.register('achievementsStatistics')}
                      placeholder="Notable achievements, awards, statistics, or milestones"
                      rows={3}
                    />
                  </div>

                  <div>
                    <Label htmlFor="logoUrl">Logo URL</Label>
                    <Input
                      id="logoUrl"
                      {...form.register('logoUrl')}
                      placeholder="https://example.com/logo.png (optional)"
                      type="url"
                    />
                    {form.formState.errors.logoUrl && (
                      <p className="text-sm text-destructive mt-1">
                        {form.formState.errors.logoUrl.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="photosUrls">Photos URLs</Label>
                    <Textarea
                      id="photosUrls"
                      {...form.register('photosUrls')}
                      placeholder="Enter photo URLs separated by commas (e.g., https://example.com/photo1.jpg, https://example.com/photo2.jpg)"
                      rows={3}
                    />
                  </div>

                  <div>
                    <Label htmlFor="brandedMaterials">Branded Materials</Label>
                    <Textarea
                      id="brandedMaterials"
                      {...form.register('brandedMaterials')}
                      placeholder="Describe any existing branded materials (brochures, business cards, etc.)"
                      rows={3}
                    />
                  </div>
                </div>
              )}

              {/* Step 2: Contact & Location */}
              {currentStep === 2 && (
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="emailAddress">Email Address</Label>
                    <Input
                      id="emailAddress"
                      type="email"
                      {...form.register('emailAddress')}
                      placeholder="contact@yourbusiness.com"
                    />
                    {form.formState.errors.emailAddress && (
                      <p className="text-sm text-destructive mt-1">
                        {form.formState.errors.emailAddress.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="phoneNumber">Phone Number</Label>
                    <Input
                      id="phoneNumber"
                      {...form.register('phoneNumber')}
                      placeholder="+254 700 000 000"
                    />
                  </div>

                  <div>
                    <Label htmlFor="physicalAddress">Physical Address</Label>
                    <Textarea
                      id="physicalAddress"
                      {...form.register('physicalAddress')}
                      placeholder="Street address, building, floor, etc."
                      rows={3}
                    />
                  </div>

                  <div>
                    <Label htmlFor="postalAddress">Postal Address</Label>
                    <Input
                      id="postalAddress"
                      {...form.register('postalAddress')}
                      placeholder="P.O. Box 12345, City, Country"
                    />
                  </div>

                  <div>
                    <Label htmlFor="socialMediaHandles">Social Media Handles</Label>
                    <Textarea
                      id="socialMediaHandles"
                      {...form.register('socialMediaHandles')}
                      placeholder="Enter each platform on a new line:\nFacebook: @yourpage\nTwitter: @yourhandle\nInstagram: @yourprofile\nLinkedIn: @yourcompany"
                      rows={4}
                    />
                  </div>

                  <div>
                    <Label htmlFor="pocFullName">Point of Contact - Full Name</Label>
                    <Input
                      id="pocFullName"
                      {...form.register('pocFullName')}
                      placeholder="Full name of main contact person"
                    />
                  </div>

                  <div>
                    <Label htmlFor="pocPhoneEmail">Point of Contact - Phone/Email</Label>
                    <Input
                      id="pocPhoneEmail"
                      {...form.register('pocPhoneEmail')}
                      placeholder="Phone and/or email for main contact"
                    />
                  </div>

                  <div>
                    <Label htmlFor="pocPositionRole">Point of Contact - Position/Role</Label>
                    <Input
                      id="pocPositionRole"
                      {...form.register('pocPositionRole')}
                      placeholder="Position or role of the contact person"
                    />
                  </div>

                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="hasManagementTeam"
                      checked={form.watch('hasManagementTeam')}
                      onCheckedChange={(checked) => form.setValue('hasManagementTeam', !!checked)}
                    />
                    <Label htmlFor="hasManagementTeam">
                      Do you have a management team to feature on the website?
                    </Label>
                  </div>

                  {form.watch('hasManagementTeam') && (
                    <div>
                      <Label htmlFor="managementTeamDetails">Management Team Details</Label>
                      <Textarea
                        id="managementTeamDetails"
                        {...form.register('managementTeamDetails')}
                        placeholder="Enter each team member on a new line:\nJohn Doe - CEO\nJane Smith - CTO\nMike Johnson, Marketing Director\nSarah Wilson - Operations Manager"
                        rows={5}
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Step 3: Domain & Hosting */}
              {currentStep === 3 && (
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="preferredDomainName">Preferred Domain Name</Label>
                    <Input
                      id="preferredDomainName"
                      {...form.register('preferredDomainName')}
                      placeholder="yourbusiness (without extension)"
                    />
                  </div>

                  <div>
                    <Label htmlFor="preferredDomainExtension">Preferred Domain Extension</Label>
                    <Select
                      value={form.watch('preferredDomainExtension')}
                      onValueChange={(value) => form.setValue('preferredDomainExtension', value as DomainExtension)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="com">.com</SelectItem>
                        <SelectItem value="org">.org</SelectItem>
                        <SelectItem value="net">.net</SelectItem>
                        <SelectItem value="co.ke">.co.ke</SelectItem>
                        <SelectItem value="ac.ke">.ac.ke</SelectItem>
                        <SelectItem value="or.ke">.or.ke</SelectItem>
                        <SelectItem value="go.ke">.go.ke</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {form.watch('preferredDomainExtension') === 'other' && (
                    <div>
                      <Label htmlFor="domainExtensionOther">Specify Other Extension</Label>
                      <Input
                        id="domainExtensionOther"
                        {...form.register('domainExtensionOther')}
                        placeholder="e.g., .info, .biz, .ke"
                      />
                    </div>
                  )}

                  <div>
                    <Label htmlFor="hostingPreference">Hosting Preference</Label>
                    <Select
                      value={form.watch('hostingPreference')}
                      onValueChange={(value) => form.setValue('hostingPreference', value as HostingPreference)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="techcore_hosted">TechCore Hosted (Recommended)</SelectItem>
                        <SelectItem value="client_hosted">Client Hosted</SelectItem>
                        <SelectItem value="third_party">Third Party Hosting</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {form.watch('hostingPreference') !== 'techcore_hosted' && (
                    <div>
                      <Label htmlFor="hostingCredentials">Hosting Details/Credentials</Label>
                      <Textarea
                        id="hostingCredentials"
                        {...form.register('hostingCredentials')}
                        placeholder="Provide hosting provider details, login credentials, or other relevant information"
                        rows={3}
                      />
                    </div>
                  )}

                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="wantsMaintenancePackage"
                      checked={form.watch('wantsMaintenancePackage')}
                      onCheckedChange={(checked) => form.setValue('wantsMaintenancePackage', !!checked)}
                    />
                    <Label htmlFor="wantsMaintenancePackage">
                      Interested in website maintenance package
                    </Label>
                  </div>
                </div>
              )}

              {/* Step 4: Design Preferences */}
              {currentStep === 4 && (
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="logoUrl">Logo URL (if available online)</Label>
                    <Input
                      id="logoUrl"
                      type="url"
                      {...form.register('logoUrl')}
                      placeholder="https://example.com/logo.png"
                    />
                    {form.formState.errors.logoUrl && (
                      <p className="text-sm text-destructive mt-1">
                        {form.formState.errors.logoUrl.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="photosUrls">Photos/Images URLs</Label>
                    <Textarea
                      id="photosUrls"
                      {...form.register('photosUrls')}
                      placeholder="URLs of photos/images to be used on the website (one per line)"
                      rows={4}
                    />
                  </div>

                  <div>
                    <Label htmlFor="brandedMaterials">Branded Materials</Label>
                    <Textarea
                      id="brandedMaterials"
                      {...form.register('brandedMaterials')}
                      placeholder="Description of branded materials, brochures, or marketing materials available"
                      rows={3}
                    />
                  </div>

                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="hasContentStories"
                      checked={form.watch('hasContentStories')}
                      onCheckedChange={(checked) => form.setValue('hasContentStories', !!checked)}
                    />
                    <Label htmlFor="hasContentStories">
                      Do you have existing content/stories to share?
                    </Label>
                  </div>

                  {form.watch('hasContentStories') && (
                    <div>
                      <Label htmlFor="contentLinks">Content/Stories Links</Label>
                      <Textarea
                        id="contentLinks"
                        {...form.register('contentLinks')}
                        placeholder="Links to existing content, stories, articles, or media"
                        rows={3}
                      />
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="primaryColor">Primary Color</Label>
                      <div className="flex space-x-2">
                        <Input
                          id="primaryColor"
                          type="color"
                          {...form.register('primaryColor')}
                          className="w-16 h-10"
                        />
                        <Input
                          {...form.register('primaryColor')}
                          placeholder="#000000"
                          className="flex-1"
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="secondaryColor">Secondary Color</Label>
                      <div className="flex space-x-2">
                        <Input
                          id="secondaryColor"
                          type="color"
                          {...form.register('secondaryColor')}
                          className="w-16 h-10"
                        />
                        <Input
                          {...form.register('secondaryColor')}
                          placeholder="#ffffff"
                          className="flex-1"
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="accentColor">Accent Color</Label>
                      <div className="flex space-x-2">
                        <Input
                          id="accentColor"
                          type="color"
                          {...form.register('accentColor')}
                          className="w-16 h-10"
                        />
                        <Input
                          {...form.register('accentColor')}
                          placeholder="#ff0000"
                          className="flex-1"
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="backgroundColor">Background Color</Label>
                      <div className="flex space-x-2">
                        <Input
                          id="backgroundColor"
                          type="color"
                          {...form.register('backgroundColor')}
                          className="w-16 h-10"
                        />
                        <Input
                          {...form.register('backgroundColor')}
                          placeholder="#f5f5f5"
                          className="flex-1"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="visualTheme">Visual Theme/Style Preferences</Label>
                    <Textarea
                      id="visualTheme"
                      {...form.register('visualTheme')}
                      placeholder="Describe your preferred visual style (modern, classic, minimalist, corporate, creative, etc.)"
                      rows={3}
                    />
                  </div>
                </div>
              )}

              {/* Step 5: Objectives & Features */}
              {currentStep === 5 && (
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="missionStatement">Mission Statement</Label>
                    <Textarea
                      id="missionStatement"
                      {...form.register('missionStatement')}
                      placeholder="Your organization's mission statement"
                      rows={3}
                    />
                  </div>

                  <div>
                    <Label htmlFor="visionStatement">Vision Statement</Label>
                    <Textarea
                      id="visionStatement"
                      {...form.register('visionStatement')}
                      placeholder="Your organization's vision statement"
                      rows={3}
                    />
                  </div>

                  <div>
                    <Label htmlFor="coreValues">Core Values</Label>
                    <Textarea
                      id="coreValues"
                      {...form.register('coreValues')}
                      placeholder="List your core values separated by commas (e.g., Integrity, Innovation, Customer Focus, Excellence, Teamwork)"
                      rows={3}
                    />
                  </div>

                  <div>
                    <Label htmlFor="objectives">Website Objectives</Label>
                    <Textarea
                      id="objectives"
                      {...form.register('objectives')}
                      placeholder="List your website objectives separated by commas (e.g., Increase Sales, Improve Brand Awareness, Provide Information, Generate Leads, Customer Support)"
                      rows={4}
                    />
                  </div>

                  <div>
                    <Label htmlFor="specialFeatures">Special Features Required</Label>
                    <Textarea
                      id="specialFeatures"
                      {...form.register('specialFeatures')}
                      placeholder="List special features separated by commas (e.g., Online Booking, E-commerce, Blog, Contact Forms, Photo Gallery, Live Chat, Payment Integration)"
                      rows={4}
                    />
                  </div>

                  <div>
                    <Label htmlFor="additionalNotes">Additional Notes/Requirements</Label>
                    <Textarea
                      id="additionalNotes"
                      {...form.register('additionalNotes')}
                      placeholder="Any other information or specific requirements you'd like us to know"
                      rows={4}
                    />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Navigation Buttons */}
          <div className="flex justify-between mt-8">
            <Button
              type="button"
              variant="outline"
              onClick={prevStep}
              disabled={currentStep === 1}
            >
              <ChevronLeft className="h-4 w-4 mr-2" />
              Previous
            </Button>

            {currentStep < STEPS.length ? (
              <Button type="button" onClick={nextStep}>
                Next
                <ChevronRight className="h-4 w-4 ml-2" />
              </Button>
            ) : (
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit KYC Form'}
              </Button>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}

export default KYCForm
