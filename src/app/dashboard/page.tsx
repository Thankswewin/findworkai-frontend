'use client'

import React, { useState, useEffect } from 'react'
import {
  Search, Building2, TrendingUp, Mail, Filter,
  Sparkles
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

import toast from 'react-hot-toast'

// Import components
import SearchBar from '@/components/search/search-bar'
import BusinessCard from '@/components/business-card'
import StatsCard from '@/components/stats-card'
import LoadingSkeleton from '@/components/loading-skeleton'
import ErrorState from '@/components/error-state'
import { searchBusinesses, type Business } from '@/lib/google-places'
import analytics from '@/services/analytics'
import { BusinessCategoryExplorer } from '@/components/business/BusinessCategoryExplorer'

type BusinessRecord = Business & { analyzedAt?: string; status?: string; opportunities?: string[] }

// Storage helper
const storage = {
  get: (key: string) => {
    if (typeof window === 'undefined') return null
    try {
      const item = localStorage.getItem(key)
      return item ? JSON.parse(item) : null
    } catch (error) {
      console.error('Error reading from localStorage:', error)
      return null
    }
  },
  set: (key: string, value: unknown) => {
    if (typeof window === 'undefined') return
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch (error) {
      console.error('Error writing to localStorage:', error)
    }
  }
}

export default function Dashboard() {
  const [businesses, setBusinesses] = useState<BusinessRecord[]>([])
  const [analyzedBusinesses, setAnalyzedBusinesses] = useState<BusinessRecord[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [lastSearch, setLastSearch] = useState<{ query: string; location: string } | null>(null)
  const [selectedBusiness, setSelectedBusiness] = useState<BusinessRecord | null>(null)
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [showFilters, setShowFilters] = useState(false)
  const [showAIAgent, setShowAIAgent] = useState(false)
  const [aiAgentType, setAIAgentType] = useState<'website' | 'content' | 'marketing'>('website')
  const [showEmailDialog, setShowEmailDialog] = useState(false)
  const [generatedEmail, setGeneratedEmail] = useState<{ subject: string; body: string } | null>(null)
  const [showCategoryExplorer, setShowCategoryExplorer] = useState(false)
  const [showSearchMode, setShowSearchMode] = useState(true)
  
  const visibleBusinesses = showFilters ? businesses.filter(b => b.hasWebsite === false) : businesses

  // Simplified stats
  const stats = {
    discovered: businesses.length,
    analyzed: analyzedBusinesses.length,
    opportunities: analyzedBusinesses.filter(b => b.hasWebsite === false).length,
    contacted: analyzedBusinesses.filter(b => b.status === 'contacted').length
  }

  // Load data on mount
  useEffect(() => {
    const analyzed = storage.get('findworkai_analyzed_businesses')
    setAnalyzedBusinesses(Array.isArray(analyzed) ? analyzed.filter(b =>
      b && typeof b.id === 'string' && !b.id.startsWith('demo_') && typeof b.name === 'string'
    ) : [])
  }, [])

  // Simplified search handler
  const handleSearch = async (query: string, location: string) => {
    setIsLoading(true)
    setError(null)
    setBusinesses([])
    setLastSearch({ query, location })

    try {
      const results = await searchBusinesses(query, location)
      setBusinesses(results)

      // Track analytics with proper service
      analytics.trackSearch(query, location, results.length)

      toast.success(`Found ${results.length} businesses`)
    } catch {
      setBusinesses([])
      setError('Live discovery is unavailable. Please retry or explore the sample workspace from the account menu.')
    } finally {
      setIsLoading(false)
    }
  }

  // The previous endpoint returned demonstration scores for real businesses.
  // Keep this action unavailable until verified analysis is connected.
  const handleAnalyze = async () => {
    toast.error('Business analysis is unavailable here. You can review a fictional opportunity in the sample workspace.')
  }

  // Analytics tracking helper using the analytics service
  const trackEvent = (eventName: string, properties?: Record<string, unknown>) => {
    analytics.track(eventName, properties)
  }

  // Action handlers for all features
  const handleGenerateEmail = async (business: BusinessRecord) => {
    setSelectedBusiness(business)
    setGeneratedEmail({
      subject: `A question for ${business.name}`,
      body: `Hello ${business.name} team,\n\nI'm [your name], and I help businesses with [your service]. I'd like to understand whether [specific need you have verified] is a priority for you.\n\nWould you be open to a short conversation?\n\n[Your name]`,
    })
    setShowEmailDialog(true)
  }

  const handleBuildWebsite = () => {
    toast.error('Website generation is unavailable in this account workspace.')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Simplified Header - Mobile Optimized */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="p-1.5 sm:p-2 bg-blue-600 rounded-lg">
                <Search className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
              </div>
              <div>
                <h1 className="text-lg sm:text-xl font-semibold text-gray-900">FindWorkAI</h1>
                <p className="hidden sm:block text-xs text-gray-500">Discover opportunities</p>
              </div>
            </div>
            
            <div className="flex items-center gap-1 sm:gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowFilters(!showFilters)}
                aria-label="Only businesses with no listed website"
                aria-pressed={showFilters}
                className="px-2 sm:px-3"
              >
                <Filter className="h-4 w-4 sm:mr-2" />
                <span className="hidden sm:inline">No listed website</span>
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
                className="px-2 sm:px-3"
              >
                <span className="hidden sm:inline">{viewMode === 'grid' ? 'List' : 'Grid'} View</span>
                <span className="sm:hidden">{viewMode === 'grid' ? '☰' : '⊞'}</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Toggle between Category Explorer and Search Mode */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Find Your Next Client</h2>
            <div className="flex gap-2">
              <Button
                variant={showCategoryExplorer ? "default" : "outline"}
                size="sm"
                onClick={() => {
                  setShowCategoryExplorer(true)
                  setShowSearchMode(false)
                }}
              >
                <Building2 className="h-4 w-4 mr-2" />
                Browse Categories
              </Button>
              <Button
                variant={showSearchMode ? "default" : "outline"}
                size="sm"
                onClick={() => {
                  setShowSearchMode(true)
                  setShowCategoryExplorer(false)
                }}
              >
                <Search className="h-4 w-4 mr-2" />
                Search Mode
              </Button>
            </div>
          </div>
          
          {/* Category Explorer Mode */}
          {showCategoryExplorer && (
            <BusinessCategoryExplorer 
              onAnalyze={handleAnalyze}
              onBuildWebsite={handleBuildWebsite}
              onGenerateEmail={handleGenerateEmail}
              onGenerateSMS={(b) => {
                toast.error('SMS generation is unavailable here. No message has been created or sent.')
                trackEvent('sms_generation', { business_id: b.id })
              }}
              onAnalyzeWebsite={(b) => {
                if (b.website) {
                  window.open(b.website, '_blank')
                } else {
                  toast('No website is listed for this business')
                }
              }}
              selectedBusiness={selectedBusiness}
              setSelectedBusiness={setSelectedBusiness}
              showAIAgent={showAIAgent}
              setShowAIAgent={setShowAIAgent}
              aiAgentType={aiAgentType}
              setAIAgentType={setAIAgentType}
              showEmailDialog={showEmailDialog}
              setShowEmailDialog={setShowEmailDialog}
              generatedEmail={generatedEmail}
              setGeneratedEmail={setGeneratedEmail}
            />
          )}
          
          {/* Traditional Search Mode */}
          {showSearchMode && (
            <SearchBar onSearch={handleSearch} isLoading={isLoading} />
          )}
        </div>

        {/* Simplified Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <StatsCard
            title="Discovered"
            value={stats.discovered}
            icon={<Building2 className="h-5 w-5" />}
            color="blue"
          />
          <StatsCard
            title="Saved on device"
            value={stats.analyzed}
            icon={<TrendingUp className="h-5 w-5" />}
            color="purple"
          />
          <StatsCard
            title="Opportunities"
            value={stats.opportunities}
            icon={<Sparkles className="h-5 w-5" />}
            color="orange"
          />
          <StatsCard
            title="Marked contacted"
            value={stats.contacted}
            icon={<Mail className="h-5 w-5" />}
            color="green"
          />
        </div>

        {/* Error State */}
        {error && (
          <ErrorState
            message={error}
            onRetry={() => {
              if (lastSearch) handleSearch(lastSearch.query, lastSearch.location)
            }}
          />
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <LoadingSkeleton key={i} />
            ))}
          </div>
        )}

        {/* Results Section - Only show in search mode */}
        {showSearchMode && !isLoading && visibleBusinesses.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                {visibleBusinesses.length} Results Found
              </h3>
              {showFilters && (
                <div className="flex gap-2">
                  <Badge variant="secondary">No listed website</Badge>
                </div>
              )}
            </div>
            
            <div className={`grid gap-4 ${
              viewMode === 'grid' 
                ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' 
                : 'grid-cols-1'
            }`}>
              {visibleBusinesses.map((business) => (
                <BusinessCard
                  key={business.id}
                  business={business}
                  onAnalyze={handleAnalyze}
                  onBuildWebsite={handleBuildWebsite}
                  onGenerateEmail={handleGenerateEmail}
                  onGenerateSMS={(b) => {
                    toast.error('SMS generation is unavailable here. No message has been created or sent.')
                    trackEvent('sms_generation', { business_id: b.id })
                  }}
                  onAnalyzeWebsite={(b) => {
                    if (b.website) {
                      window.open(b.website, '_blank')
                    } else {
                      toast('No website is listed for this business')
                    }
                  }}
                  isAnalyzing={false}
                  viewMode={viewMode}
                />
              ))}
            </div>
          </div>
        )}

        {/* Empty State - Only show in search mode */}
        {showSearchMode && !isLoading && !error && visibleBusinesses.length === 0 && !error && (
          <Card className="p-12">
            <CardContent className="text-center">
              <div className="mx-auto w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <Search className="h-6 w-6 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Start Discovering Opportunities
              </h3>
              <p className="text-gray-600 mb-4">
                Search for businesses in your area that need your services
              </p>
              <div className="flex gap-2 justify-center">
                <Badge variant="outline">Try restaurants</Badge>
                <Badge variant="outline">Try dentists</Badge>
                <Badge variant="outline">Try law firms</Badge>
              </div>
            </CardContent>
          </Card>
        )}
      </main>

      {/* Email Dialog */}
      {showEmailDialog && generatedEmail && (
        <Dialog open={showEmailDialog} onOpenChange={setShowEmailDialog}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Template draft</DialogTitle>
              <DialogDescription>
                Local template for {selectedBusiness?.name}. Replace the placeholders and verify every claim before using it. Nothing has been sent.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div>
                <h4 className="font-semibold text-sm text-gray-700 mb-2">Subject:</h4>
                <p className="p-3 bg-gray-50 rounded-lg">{generatedEmail.subject}</p>
              </div>
              <div>
                <h4 className="font-semibold text-sm text-gray-700 mb-2">Email Body:</h4>
                <div className="p-4 bg-gray-50 rounded-lg whitespace-pre-wrap">
                  {generatedEmail.body}
                </div>
              </div>
              <div className="flex gap-2 justify-end">
                <Button
                  variant="outline"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(generatedEmail.body)
                      toast.success('Draft copied to clipboard')
                    } catch {
                      toast.error('Copy was unavailable. Select and copy the draft text instead.')
                    }
                  }}
                >
                  Copy to Clipboard
                </Button>
                <Button
                  onClick={() => {
                    // Open email client
                    const mailto = `mailto:?subject=${encodeURIComponent(generatedEmail.subject)}&body=${encodeURIComponent(generatedEmail.body)}`
                    window.open(mailto)
                  }}
                >
                  <Mail className="mr-2 h-4 w-4" />
                  Open in Email Client
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
