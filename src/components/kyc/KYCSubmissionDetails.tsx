import React from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { 
  Building2, 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Globe, 
  Target, 
  Palette, 
  Users, 
  FileText,
  ExternalLink,
  Calendar,
  Monitor
} from 'lucide-react'
import type { KYCSubmission } from '@/types'

interface KYCSubmissionDetailsProps {
  submission: KYCSubmission | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export const KYCSubmissionDetails: React.FC<KYCSubmissionDetailsProps> = ({
  submission,
  open,
  onOpenChange
}) => {
  if (!submission) return null

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString()
  }

  const renderColorSwatch = (color: string | undefined, label: string) => {
    if (!color) return null
    return (
      <div className="flex items-center space-x-2">
        <div 
          className="w-6 h-6 rounded border border-gray-300"
          style={{ backgroundColor: color }}
        />
        <span className="text-sm">{label}: {color}</span>
      </div>
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Building2 className="h-5 w-5" />
            <span>KYC Submission Details</span>
          </DialogTitle>
        </DialogHeader>
        
        <ScrollArea className="max-h-[75vh] pr-4">
          <div className="space-y-6">
            {/* Basic Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Building2 className="h-4 w-4" />
                  <span>Business Information</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Business Name</label>
                    <p className="text-lg font-semibold">{submission.businessName}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Primary Contact</label>
                    <p>{submission.primaryContactPerson}</p>
                  </div>
                  {submission.designationRole && (
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Role/Designation</label>
                      <p>{submission.designationRole}</p>
                    </div>
                  )}
                  {submission.emailAddress && (
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Email</label>
                      <p className="flex items-center space-x-1">
                        <Mail className="h-4 w-4" />
                        <span>{submission.emailAddress}</span>
                      </p>
                    </div>
                  )}
                  {submission.phoneNumber && (
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Phone</label>
                      <p className="flex items-center space-x-1">
                        <Phone className="h-4 w-4" />
                        <span>{submission.phoneNumber}</span>
                      </p>
                    </div>
                  )}
                </div>
                
                {submission.backgroundDescription && (
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Background Description</label>
                    <p className="mt-1 text-sm leading-relaxed">{submission.backgroundDescription}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Address Information */}
            {(submission.physicalAddress || submission.postalAddress) && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <MapPin className="h-4 w-4" />
                    <span>Address Information</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {submission.physicalAddress && (
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">Physical Address</label>
                        <p className="text-sm">{submission.physicalAddress}</p>
                      </div>
                    )}
                    {submission.postalAddress && (
                      <div>
                        <label className="text-sm font-medium text-muted-foreground">Postal Address</label>
                        <p className="text-sm">{submission.postalAddress}</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Social Media Handles */}
            {submission.socialMediaHandles && Object.keys(submission.socialMediaHandles).length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Globe className="h-4 w-4" />
                    <span>Social Media Handles</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {Object.entries(submission.socialMediaHandles).map(([platform, handle]) => (
                      <div key={platform} className="flex items-center space-x-2">
                        <Badge variant="outline" className="capitalize">{platform}</Badge>
                        <span className="text-sm">{handle}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Services & Achievements */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Target className="h-4 w-4" />
                  <span>Services & Achievements</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {submission.servicesOffered && Array.isArray(submission.servicesOffered) && submission.servicesOffered.length > 0 && (
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Services Offered</label>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {submission.servicesOffered.map((service, index) => (
                        <Badge key={index} variant="secondary">{service}</Badge>
                      ))}
                    </div>
                  </div>
                )}
                
                {submission.achievementsStatistics && (
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Achievements & Statistics</label>
                    <p className="mt-1 text-sm leading-relaxed">{submission.achievementsStatistics}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Branding & Media */}
            {(submission.logoUrl || submission.photosUrls || submission.brandedMaterials) && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Monitor className="h-4 w-4" />
                    <span>Branding & Media</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {submission.logoUrl && (
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Logo URL</label>
                      <div className="flex items-center space-x-2 mt-1">
                        <ExternalLink className="h-4 w-4 text-muted-foreground" />
                        <a 
                          href={submission.logoUrl} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-sm text-blue-600 hover:text-blue-800 underline break-all"
                        >
                          {submission.logoUrl}
                        </a>
                      </div>
                    </div>
                  )}
                  
                  {submission.photosUrls && (
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Photos URLs</label>
                      <div className="space-y-2 mt-1">
                        {Array.isArray(submission.photosUrls) ? (
                          // Handle array format (new data)
                          submission.photosUrls.map((url, index) => (
                            <div key={index} className="flex items-center space-x-2">
                              <ExternalLink className="h-4 w-4 text-muted-foreground" />
                              <a 
                                href={url} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="text-sm text-blue-600 hover:text-blue-800 underline break-all"
                              >
                                {url}
                              </a>
                            </div>
                          ))
                        ) : (
                          // Handle string format (legacy data) - split by commas
                          (submission.photosUrls as string).split(',').map((url, index) => {
                            const trimmedUrl = url.trim()
                            return trimmedUrl ? (
                              <div key={index} className="flex items-center space-x-2">
                                <ExternalLink className="h-4 w-4 text-muted-foreground" />
                                <a 
                                  href={trimmedUrl} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className="text-sm text-blue-600 hover:text-blue-800 underline break-all"
                                >
                                  {trimmedUrl}
                                </a>
                              </div>
                            ) : null
                          })
                        )}
                      </div>
                    </div>
                  )}
                  
                  {submission.brandedMaterials && (
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Branded Materials</label>
                      <div className="mt-1 space-y-2">
                        {Array.isArray(submission.brandedMaterials) ? (
                          submission.brandedMaterials.map((material, index) => (
                            <div key={index} className="p-2 bg-muted/50 rounded">
                              <div className="font-medium text-sm">{material.name}</div>
                              {material.description && (
                                <p className="text-sm text-muted-foreground mt-1">{material.description}</p>
                              )}
                              {material.url && (
                                <div className="flex items-center space-x-2 mt-1">
                                  <ExternalLink className="h-3 w-3 text-muted-foreground" />
                                  <a 
                                    href={material.url} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="text-sm text-blue-600 hover:text-blue-800 underline break-all"
                                  >
                                    {material.url}
                                  </a>
                                </div>
                              )}
                            </div>
                          ))
                        ) : (
                          // Handle legacy string format
                          <p className="text-sm leading-relaxed">{submission.brandedMaterials as string}</p>
                        )}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Mission, Vision, Values */}
            {(submission.missionStatement || submission.visionStatement || submission.coreValues) && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Target className="h-4 w-4" />
                    <span>Mission, Vision & Values</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {submission.missionStatement && (
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Mission Statement</label>
                      <p className="mt-1 text-sm leading-relaxed">{submission.missionStatement}</p>
                    </div>
                  )}
                  
                  {submission.visionStatement && (
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Vision Statement</label>
                      <p className="mt-1 text-sm leading-relaxed">{submission.visionStatement}</p>
                    </div>
                  )}
                  
                  {submission.coreValues && Array.isArray(submission.coreValues) && submission.coreValues.length > 0 && (
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Core Values</label>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {submission.coreValues.map((value, index) => (
                          <Badge key={index} variant="outline">{value}</Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Domain & Hosting */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Globe className="h-4 w-4" />
                  <span>Domain & Hosting Preferences</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {submission.preferredDomainName && (
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Preferred Domain</label>
                      <p>{submission.preferredDomainName}.{submission.preferredDomainExtension}</p>
                    </div>
                  )}
                  
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Hosting Preference</label>
                    <Badge variant="secondary">{submission.hostingPreference}</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Colors & Theme */}
            {(submission.primaryColor || submission.secondaryColor || submission.visualTheme) && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Palette className="h-4 w-4" />
                    <span>Design & Colors</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    {renderColorSwatch(submission.primaryColor, 'Primary')}
                    {renderColorSwatch(submission.secondaryColor, 'Secondary')}
                    {renderColorSwatch(submission.accentColor, 'Accent')}
                    {renderColorSwatch(submission.backgroundColor, 'Background')}
                  </div>
                  
                  {submission.visualTheme && (
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Visual Theme</label>
                      <p className="mt-1">{submission.visualTheme}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Website Objectives */}
            {submission.objectives && Array.isArray(submission.objectives) && submission.objectives.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Target className="h-4 w-4" />
                    <span>Website Objectives</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {submission.objectives.map((objective, index) => (
                      <Badge key={index} variant="default">{objective}</Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Management Team */}
            {submission.hasManagementTeam && submission.managementTeamDetails && Array.isArray(submission.managementTeamDetails) && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Users className="h-4 w-4" />
                    <span>Management Team</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {submission.managementTeamDetails.map((member, index) => (
                      <div key={index} className="flex items-center justify-between p-2 bg-muted rounded">
                        <span className="font-medium">{member.name}</span>
                        <Badge variant="outline">{member.role}</Badge>
                      </div>
                    ))}
                  </div>
                  
                  {submission.wantsMaintenancePackage && (
                    <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                      <p className="text-sm text-blue-800">✓ Wants maintenance package</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Point of Contact */}
            {(submission.pocFullName || submission.pocPhoneEmail || submission.pocPositionRole) && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <User className="h-4 w-4" />
                    <span>Point of Contact</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {submission.pocFullName && (
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Full Name</label>
                      <p>{submission.pocFullName}</p>
                    </div>
                  )}
                  {submission.pocPhoneEmail && (
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Contact</label>
                      <p>{submission.pocPhoneEmail}</p>
                    </div>
                  )}
                  {submission.pocPositionRole && (
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Position/Role</label>
                      <p>{submission.pocPositionRole}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Additional Information */}
            {(submission.additionalNotes || submission.specialFeatures) && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <FileText className="h-4 w-4" />
                    <span>Additional Information</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {submission.additionalNotes && (
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Additional Notes</label>
                      <p className="mt-1 text-sm leading-relaxed">{submission.additionalNotes}</p>
                    </div>
                  )}
                  
                  {submission.specialFeatures && Array.isArray(submission.specialFeatures) && submission.specialFeatures.length > 0 && (
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Special Features</label>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {submission.specialFeatures.map((feature, index) => (
                          <Badge key={index} variant="secondary">{feature}</Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Submission Metadata */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Calendar className="h-4 w-4" />
                  <span>Submission Details</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Submitted At</label>
                    <p>{submission.submittedAt ? formatDate(submission.submittedAt) : 'N/A'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Created At</label>
                    <p>{formatDate(submission.createdAt)}</p>
                  </div>
                  {submission.ipAddress && (
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">IP Address</label>
                      <p>{submission.ipAddress}</p>
                    </div>
                  )}
                  {submission.userAgent && (
                    <div className="md:col-span-2">
                      <label className="text-sm font-medium text-muted-foreground">User Agent</label>
                      <p className="text-xs text-muted-foreground break-all">{submission.userAgent}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}
