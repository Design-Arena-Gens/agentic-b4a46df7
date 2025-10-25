import { useState } from 'react'
import './App.css'
import { Search, Globe, Link2, FileText, Image, Code, ExternalLink, Loader2, AlertCircle } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Alert, AlertDescription } from '@/components/ui/alert'

interface WebInfo {
  url: string
  title: string
  description: string
  favicon: string
  images: string[]
  links: string[]
  headers: Record<string, string>
  statusCode: number
  contentType: string
  loadTime: number
}

function App() {
  const [url, setUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [webInfo, setWebInfo] = useState<WebInfo | null>(null)

  const analyzeUrl = async () => {
    if (!url) {
      setError('Please enter a valid URL')
      return
    }

    let targetUrl = url
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      targetUrl = 'https://' + url
    }

    setLoading(true)
    setError('')
    setWebInfo(null)

    try {
      const startTime = performance.now()
      
      const response = await fetch(targetUrl, {
        method: 'GET',
        mode: 'cors',
      })

      const loadTime = performance.now() - startTime
      const html = await response.text()
      
      const parser = new DOMParser()
      const doc = parser.parseFromString(html, 'text/html')

      const title = doc.querySelector('title')?.textContent || 'No title found'
      const description = doc.querySelector('meta[name="description"]')?.getAttribute('content') || 
                         doc.querySelector('meta[property="og:description"]')?.getAttribute('content') || 
                         'No description found'
      
      const favicon = doc.querySelector('link[rel="icon"]')?.getAttribute('href') || 
                     doc.querySelector('link[rel="shortcut icon"]')?.getAttribute('href') || 
                     new URL('/favicon.ico', targetUrl).href

      const images = Array.from(doc.querySelectorAll('img'))
        .map(img => img.src)
        .filter(src => src && src.startsWith('http'))
        .slice(0, 20)

      const links = Array.from(doc.querySelectorAll('a[href]'))
        .map(a => a.getAttribute('href'))
        .filter((href): href is string => href !== null && (href.startsWith('http') || href.startsWith('/')))
        .slice(0, 50)

      const headers: Record<string, string> = {}
      response.headers.forEach((value, key) => {
        headers[key] = value
      })

      setWebInfo({
        url: targetUrl,
        title,
        description,
        favicon,
        images,
        links,
        headers,
        statusCode: response.status,
        contentType: response.headers.get('content-type') || 'unknown',
        loadTime: Math.round(loadTime)
      })
    } catch (err) {
      setError(`Failed to fetch URL: ${err instanceof Error ? err.message : 'Unknown error'}. Note: Some websites block cross-origin requests.`)
    } finally {
      setLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      analyzeUrl()
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-3 mb-4">
              <Globe className="w-12 h-12 text-indigo-600" />
              <h1 className="text-4xl font-bold text-gray-900">Web Information Analyzer</h1>
            </div>
            <p className="text-lg text-gray-600">Extract comprehensive information from any website</p>
          </div>

          <Card className="mb-8 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Search className="w-5 h-5" />
                Enter URL to Analyze
              </CardTitle>
              <CardDescription>
                Get metadata, images, links, headers, and more from any web page
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2">
                <Input
                  type="text"
                  placeholder="https://example.com"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  onKeyPress={handleKeyPress}
                  className="flex-1"
                  disabled={loading}
                />
                <Button 
                  onClick={analyzeUrl} 
                  disabled={loading}
                  className="bg-indigo-600 hover:bg-indigo-700"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Search className="w-4 h-4 mr-2" />
                      Analyze
                    </>
                  )}
                </Button>
              </div>

              {error && (
                <Alert className="mt-4 border-red-200 bg-red-50">
                  <AlertCircle className="w-4 h-4 text-red-600" />
                  <AlertDescription className="text-red-800">{error}</AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>

          {webInfo && (
            <div className="space-y-6">
              <Card className="shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="w-5 h-5" />
                    Page Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-sm text-gray-600 mb-1">Title</h3>
                    <p className="text-lg">{webInfo.title}</p>
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm text-gray-600 mb-1">Description</h3>
                    <p className="text-gray-700">{webInfo.description}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h3 className="font-semibold text-sm text-gray-600 mb-1">Status Code</h3>
                      <p className="text-lg font-mono">{webInfo.statusCode}</p>
                    </div>
                    <div>
                      <h3 className="font-semibold text-sm text-gray-600 mb-1">Load Time</h3>
                      <p className="text-lg font-mono">{webInfo.loadTime}ms</p>
                    </div>
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm text-gray-600 mb-1">Content Type</h3>
                    <p className="font-mono text-sm">{webInfo.contentType}</p>
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm text-gray-600 mb-1">URL</h3>
                    <a 
                      href={webInfo.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-indigo-600 hover:text-indigo-800 flex items-center gap-1 break-all"
                    >
                      {webInfo.url}
                      <ExternalLink className="w-4 h-4 flex-shrink-0" />
                    </a>
                  </div>
                </CardContent>
              </Card>

              <Tabs defaultValue="images" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="images" className="flex items-center gap-2">
                    <Image className="w-4 h-4" />
                    Images ({webInfo.images.length})
                  </TabsTrigger>
                  <TabsTrigger value="links" className="flex items-center gap-2">
                    <Link2 className="w-4 h-4" />
                    Links ({webInfo.links.length})
                  </TabsTrigger>
                  <TabsTrigger value="headers" className="flex items-center gap-2">
                    <Code className="w-4 h-4" />
                    Headers ({Object.keys(webInfo.headers).length})
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="images">
                  <Card>
                    <CardHeader>
                      <CardTitle>Images Found</CardTitle>
                      <CardDescription>All images extracted from the page (max 20)</CardDescription>
                    </CardHeader>
                    <CardContent>
                      {webInfo.images.length > 0 ? (
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                          {webInfo.images.map((img, idx) => (
                            <div key={idx} className="border rounded-lg p-2 hover:shadow-md transition-shadow">
                              <img 
                                src={img} 
                                alt={`Image ${idx + 1}`}
                                className="w-full h-32 object-cover rounded mb-2"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src = 'https://placehold.co/200x150/png?text=Failed+to+Load'
                                }}
                              />
                              <a 
                                href={img} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="text-xs text-indigo-600 hover:text-indigo-800 break-all flex items-center gap-1"
                              >
                                View
                                <ExternalLink className="w-3 h-3 flex-shrink-0" />
                              </a>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-gray-500">No images found on this page</p>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="links">
                  <Card>
                    <CardHeader>
                      <CardTitle>Links Found</CardTitle>
                      <CardDescription>All links extracted from the page (max 50)</CardDescription>
                    </CardHeader>
                    <CardContent>
                      {webInfo.links.length > 0 ? (
                        <div className="space-y-2 max-h-96 overflow-y-auto">
                          {webInfo.links.map((link, idx) => (
                            <div key={idx} className="flex items-center gap-2 p-2 hover:bg-gray-50 rounded">
                              <Link2 className="w-4 h-4 text-gray-400 flex-shrink-0" />
                              <a 
                                href={link.startsWith('/') ? new URL(link, webInfo.url).href : link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sm text-indigo-600 hover:text-indigo-800 break-all"
                              >
                                {link}
                              </a>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-gray-500">No links found on this page</p>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="headers">
                  <Card>
                    <CardHeader>
                      <CardTitle>HTTP Headers</CardTitle>
                      <CardDescription>Response headers from the server</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2 max-h-96 overflow-y-auto">
                        {Object.entries(webInfo.headers).map(([key, value]) => (
                          <div key={key} className="p-3 bg-gray-50 rounded font-mono text-sm">
                            <span className="font-semibold text-indigo-600">{key}:</span>{' '}
                            <span className="text-gray-700">{value}</span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>
          )}

          {!webInfo && !loading && (
            <Card className="shadow-lg bg-white/50">
              <CardContent className="pt-6">
                <div className="text-center py-12">
                  <Globe className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-700 mb-2">Ready to Analyze</h3>
                  <p className="text-gray-500">Enter a URL above to extract comprehensive web information</p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}

export default App
