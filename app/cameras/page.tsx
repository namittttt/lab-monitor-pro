"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Camera,
  Plus,
  Settings,
  Eye,
  Download,
  RefreshCw,
  Monitor,
  LogOut,
  Clock,
  ImageIcon,
  AlertCircle,
  CheckCircle,
  XCircle,
} from "lucide-react"

interface CameraConfig {
  id: string
  name: string
  ipAddress: string
  port: number
  rtspUrl: string
  httpUrl: string
  status: "online" | "offline" | "error"
  labId: string
  labName: string
  lastScreenshot: string
  screenshotFrequency: number
  responseTime?: number
  errorMessage?: string
}

interface Screenshot {
  id: string
  cameraId: string
  cameraName: string
  filePath: string
  capturedAt: string
  detectionCount: number
  width: number
  height: number
}

export default function CameraManagement() {
  const [cameras, setCameras] = useState<CameraConfig[]>([])
  const [screenshots, setScreenshots] = useState<Screenshot[]>([])
  const [selectedLab, setSelectedLab] = useState<string>("all")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [newCamera, setNewCamera] = useState({
    name: "",
    ipAddress: "",
    port: 554,
    username: "",
    password: "",
    labId: "",
    screenshotFrequency: 30,
  })
  const router = useRouter()

  useEffect(() => {
    fetchCameras()
    fetchScreenshots()
    // Set up auto-refresh every 30 seconds
    const interval = setInterval(() => {
      fetchCameras()
      fetchScreenshots()
    }, 30000)
    return () => clearInterval(interval)
  }, [])

  const fetchCameras = async () => {
    try {
      const response = await fetch("/api/cameras")
      const data = await response.json()
      if (data.success) {
        setCameras(data.data)
      }
    } catch (error) {
      console.error("Error fetching cameras:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const fetchScreenshots = async () => {
    try {
      const response = await fetch("/api/cameras/screenshots")
      const data = await response.json()
      if (data.success) {
        setScreenshots(data.data)
      }
    } catch (error) {
      console.error("Error fetching screenshots:", error)
    }
  }

  const addCamera = async () => {
    try {
      const response = await fetch("/api/cameras", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newCamera),
      })
      const data = await response.json()
      if (data.success) {
        fetchCameras()
        setIsAddDialogOpen(false)
        setNewCamera({
          name: "",
          ipAddress: "",
          port: 554,
          username: "",
          password: "",
          labId: "",
          screenshotFrequency: 30,
        })
      }
    } catch (error) {
      console.error("Error adding camera:", error)
    }
  }

  const testCamera = async (cameraId: string) => {
    try {
      const response = await fetch(`/api/cameras/${cameraId}/test`, {
        method: "POST",
      })
      const data = await response.json()
      if (data.success) {
        fetchCameras()
      }
    } catch (error) {
      console.error("Error testing camera:", error)
    }
  }

  const captureScreenshot = async (cameraId: string) => {
    try {
      const response = await fetch(`/api/cameras/${cameraId}/screenshot`, {
        method: "POST",
      })
      const data = await response.json()
      if (data.success) {
        fetchScreenshots()
      }
    } catch (error) {
      console.error("Error capturing screenshot:", error)
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "online":
        return <CheckCircle className="h-4 w-4 text-green-600" />
      case "offline":
        return <XCircle className="h-4 w-4 text-red-600" />
      case "error":
        return <AlertCircle className="h-4 w-4 text-orange-600" />
      default:
        return <AlertCircle className="h-4 w-4 text-gray-400" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "online":
        return "bg-green-100 text-green-800"
      case "offline":
        return "bg-red-100 text-red-800"
      case "error":
        return "bg-orange-100 text-orange-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const filteredCameras = selectedLab === "all" ? cameras : cameras.filter((cam) => cam.labId === selectedLab)

  const onlineCameras = cameras.filter((cam) => cam.status === "online").length
  const totalCameras = cameras.length

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Monitor className="h-8 w-8 text-blue-600 mr-3" />
              <div>
                <h1 className="text-xl font-semibold text-gray-900">Camera Management</h1>
                <p className="text-sm text-gray-500">Manage IP cameras and view screenshots</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Badge variant="outline" className="text-sm">
                {onlineCameras}/{totalCameras} Online
              </Badge>
              <Button variant="outline" onClick={() => router.push("/dashboard")}>
                Back to Dashboard
              </Button>
              <Button variant="outline" onClick={() => router.push("/")}>
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Camera className="h-8 w-8 text-blue-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Cameras</p>
                  <p className="text-2xl font-bold text-blue-600">{totalCameras}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <CheckCircle className="h-8 w-8 text-green-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Online</p>
                  <p className="text-2xl font-bold text-green-600">{onlineCameras}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <ImageIcon className="h-8 w-8 text-purple-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Screenshots Today</p>
                  <p className="text-2xl font-bold text-purple-600">{screenshots.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Clock className="h-8 w-8 text-orange-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Capture Frequency</p>
                  <p className="text-2xl font-bold text-orange-600">30min</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="cameras" className="space-y-6">
          <div className="flex justify-between items-center">
            <TabsList>
              <TabsTrigger value="cameras">Camera Configuration</TabsTrigger>
              <TabsTrigger value="screenshots">Screenshots</TabsTrigger>
              <TabsTrigger value="monitoring">Live Monitoring</TabsTrigger>
            </TabsList>

            <div className="flex items-center space-x-4">
              <Select value={selectedLab} onValueChange={setSelectedLab}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Filter by lab" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Labs</SelectItem>
                  <SelectItem value="1">Computer Lab 1</SelectItem>
                  <SelectItem value="2">Computer Lab 2</SelectItem>
                  <SelectItem value="3">Computer Lab 3</SelectItem>
                </SelectContent>
              </Select>

              <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Camera
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>Add New IP Camera</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="name">Camera Name</Label>
                      <Input
                        id="name"
                        value={newCamera.name}
                        onChange={(e) => setNewCamera({ ...newCamera, name: e.target.value })}
                        placeholder="e.g., Lab 1 Camera 1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="ip">IP Address</Label>
                      <Input
                        id="ip"
                        value={newCamera.ipAddress}
                        onChange={(e) => setNewCamera({ ...newCamera, ipAddress: e.target.value })}
                        placeholder="192.168.1.100"
                      />
                    </div>
                    <div>
                      <Label htmlFor="port">Port</Label>
                      <Input
                        id="port"
                        type="number"
                        value={newCamera.port}
                        onChange={(e) => setNewCamera({ ...newCamera, port: Number.parseInt(e.target.value) })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="username">Username (Optional)</Label>
                      <Input
                        id="username"
                        value={newCamera.username}
                        onChange={(e) => setNewCamera({ ...newCamera, username: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="password">Password (Optional)</Label>
                      <Input
                        id="password"
                        type="password"
                        value={newCamera.password}
                        onChange={(e) => setNewCamera({ ...newCamera, password: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="frequency">Screenshot Frequency (minutes)</Label>
                      <Input
                        id="frequency"
                        type="number"
                        value={newCamera.screenshotFrequency}
                        onChange={(e) =>
                          setNewCamera({ ...newCamera, screenshotFrequency: Number.parseInt(e.target.value) })
                        }
                      />
                    </div>
                    <Button onClick={addCamera} className="w-full">
                      Add Camera
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          <TabsContent value="cameras" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCameras.map((camera) => (
                <Card key={camera.id} className="relative">
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg">{camera.name}</CardTitle>
                        <p className="text-sm text-gray-500">
                          {camera.ipAddress}:{camera.port}
                        </p>
                      </div>
                      <Badge className={getStatusColor(camera.status)}>
                        <div className="flex items-center space-x-1">
                          {getStatusIcon(camera.status)}
                          <span>{camera.status}</span>
                        </div>
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="aspect-video bg-gray-200 rounded-lg flex items-center justify-center">
                      <Camera className="h-12 w-12 text-gray-400" />
                    </div>

                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Lab:</span>
                        <span className="font-medium">{camera.labName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Last Screenshot:</span>
                        <span className="font-medium">
                          {camera.lastScreenshot ? new Date(camera.lastScreenshot).toLocaleTimeString() : "Never"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Frequency:</span>
                        <span className="font-medium">{camera.screenshotFrequency} min</span>
                      </div>
                      {camera.responseTime && (
                        <div className="flex justify-between">
                          <span className="text-gray-600">Response Time:</span>
                          <span className="font-medium">{camera.responseTime}ms</span>
                        </div>
                      )}
                    </div>

                    {camera.errorMessage && (
                      <div className="p-2 bg-red-50 rounded text-sm text-red-700">{camera.errorMessage}</div>
                    )}

                    <div className="flex space-x-2">
                      <Button size="sm" variant="outline" onClick={() => testCamera(camera.id)}>
                        <RefreshCw className="h-4 w-4 mr-1" />
                        Test
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => captureScreenshot(camera.id)}>
                        <Camera className="h-4 w-4 mr-1" />
                        Capture
                      </Button>
                      <Button size="sm" variant="outline">
                        <Settings className="h-4 w-4 mr-1" />
                        Config
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {/* Demo Webcam Card */}
              <Card className="border-2 border-dashed border-blue-300 bg-blue-50">
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg text-blue-700">Demo: Laptop Webcam</CardTitle>
                      <p className="text-sm text-blue-600">localhost:0</p>
                    </div>
                    <Badge className="bg-blue-100 text-blue-800">
                      <div className="flex items-center space-x-1">
                        <CheckCircle className="h-4 w-4" />
                        <span>demo</span>
                      </div>
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="aspect-video bg-gradient-to-br from-blue-100 to-blue-200 rounded-lg flex items-center justify-center">
                    <div className="text-center">
                      <Camera className="h-12 w-12 text-blue-500 mx-auto mb-2" />
                      <p className="text-sm text-blue-600">Laptop Camera</p>
                    </div>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Type:</span>
                      <span className="font-medium text-blue-600">Webcam Demo</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Frequency:</span>
                      <span className="font-medium">1 min (demo)</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Status:</span>
                      <span className="font-medium text-green-600">Ready</span>
                    </div>
                  </div>

                  <div className="p-2 bg-blue-100 rounded text-sm text-blue-700">
                    Click "Start Demo" to begin capturing from your laptop camera
                  </div>

                  <div className="flex space-x-2">
                    <Button
                      size="sm"
                      className="bg-blue-600 hover:bg-blue-700"
                      onClick={() => {
                        // This would trigger the webcam demo
                        alert(
                          "Webcam demo would start here. Run 'python3 scripts/camera_manager.py webcam' in terminal.",
                        )
                      }}
                    >
                      <Camera className="h-4 w-4 mr-1" />
                      Start Demo
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => router.push("/webcam-demo")}>
                      <Eye className="h-4 w-4 mr-1" />
                      View Live
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="screenshots" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {screenshots.map((screenshot) => (
                <Card key={screenshot.id}>
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-sm">{screenshot.cameraName}</CardTitle>
                        <p className="text-xs text-gray-500">{new Date(screenshot.capturedAt).toLocaleString()}</p>
                      </div>
                      <Badge variant="outline">{screenshot.detectionCount} detections</Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="aspect-video bg-gray-200 rounded-lg flex items-center justify-center mb-3">
                      <ImageIcon className="h-8 w-8 text-gray-400" />
                    </div>
                    <div className="flex justify-between text-xs text-gray-500 mb-3">
                      <span>
                        {screenshot.width}x{screenshot.height}
                      </span>
                      <span>{new Date(screenshot.capturedAt).toLocaleTimeString()}</span>
                    </div>
                    <div className="flex space-x-2">
                      <Button size="sm" variant="outline" className="flex-1 bg-transparent">
                        <Eye className="h-4 w-4 mr-1" />
                        View
                      </Button>
                      <Button size="sm" variant="outline" className="flex-1 bg-transparent">
                        <Download className="h-4 w-4 mr-1" />
                        Download
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="monitoring" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCameras
                .filter((cam) => cam.status === "online")
                .map((camera) => (
                  <Card key={camera.id}>
                    <CardHeader className="pb-3">
                      <div className="flex justify-between items-center">
                        <CardTitle className="text-lg">{camera.name}</CardTitle>
                        <Badge className="bg-green-100 text-green-800">
                          <div className="flex items-center space-x-1">
                            <div className="w-2 h-2 bg-green-600 rounded-full animate-pulse" />
                            <span>Live</span>
                          </div>
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="aspect-video bg-black rounded-lg flex items-center justify-center mb-3">
                        <div className="text-white text-center">
                          <Camera className="h-12 w-12 mx-auto mb-2 opacity-50" />
                          <p className="text-sm opacity-75">Live Feed</p>
                          <p className="text-xs opacity-50">{camera.ipAddress}</p>
                        </div>
                      </div>
                      <Button variant="outline" className="w-full bg-transparent">
                        <Eye className="h-4 w-4 mr-2" />
                        View Full Screen
                      </Button>
                    </CardContent>
                  </Card>
                ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
