"use client"

import { useState, useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import {
  Users,
  AlertTriangle,
  Activity,
  Clock,
  Camera,
  Monitor,
  LogOut,
  Download,
  Smartphone,
  UtensilsCrossed,
} from "lucide-react"

interface LabData {
  id: string
  name: string
  code: string
  currentStudents: number
  activeAlerts: number
  utilization: number
  sessionDuration: number
  capacity: number
  cameraStatus: string
  aiProcessing: string
  lastUpdate: string
}

interface Violation {
  id: string
  type: "mobile_phone" | "eating" | "sleeping"
  location: string
  time: string
  icon: any
}

interface DailyStat {
  label: string
  value: string | number
  change?: string
  icon: any
  color: string
}

export default function LabDetail() {
  const router = useRouter()
  const params = useParams()
  const [labData, setLabData] = useState<LabData | null>(null)
  const [violations, setViolations] = useState<Violation[]>([])
  const [dailyStats, setDailyStats] = useState<DailyStat[]>([])
  const [activeTab, setActiveTab] = useState("overview")

  useEffect(() => {
    // Simulate fetching lab data
    const mockLabData: LabData = {
      id: params.id as string,
      name: "Computer Lab 1",
      code: "COMP_LAB_1",
      currentStudents: 24,
      activeAlerts: 3,
      utilization: 78,
      sessionDuration: 2.4,
      capacity: 30,
      cameraStatus: "Online",
      aiProcessing: "Active",
      lastUpdate: "2 seconds ago",
    }

    const mockViolations: Violation[] = [
      {
        id: "1",
        type: "mobile_phone",
        location: "Seat 12",
        time: "2 minutes ago",
        icon: Smartphone,
      },
      {
        id: "2",
        type: "eating",
        location: "Seat 8",
        time: "5 minutes ago",
        icon: UtensilsCrossed,
      },
      {
        id: "3",
        type: "mobile_phone",
        location: "Seat 15",
        time: "8 minutes ago",
        icon: Smartphone,
      },
    ]

    const mockDailyStats: DailyStat[] = [
      {
        label: "Total Students",
        value: 156,
        change: "+12% vs yesterday",
        icon: Users,
        color: "text-blue-600",
      },
      {
        label: "Peak Occupancy",
        value: 28,
        change: "93% of capacity",
        icon: Activity,
        color: "text-green-600",
      },
      {
        label: "Avg Session",
        value: "2.4h",
        change: "Per student session",
        icon: Clock,
        color: "text-purple-600",
      },
      {
        label: "Violations",
        value: 12,
        change: "-3% vs yesterday",
        icon: AlertTriangle,
        color: "text-red-600",
      },
    ]

    setLabData(mockLabData)
    setViolations(mockViolations)
    setDailyStats(mockDailyStats)
  }, [params.id])

  const handleBack = () => {
    router.push("/dashboard")
  }

  const handleLogout = () => {
    router.push("/")
  }

  if (!labData) {
    return <div>Loading...</div>
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Monitor className="h-8 w-8 text-blue-600 mr-3" />
              <div>
                <h1 className="text-xl font-semibold text-gray-900">Lab Monitor Pro</h1>
                <p className="text-sm text-gray-500">{labData.name}</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-500">10/8/2025, 12:09:33 pm</span>
              <Button variant="outline" onClick={handleBack}>
                Change Lab
              </Button>
              <Button variant="outline" onClick={handleLogout}>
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
                <Users className="h-8 w-8 text-blue-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Current Students</p>
                  <p className="text-2xl font-bold text-blue-600">{labData.currentStudents}</p>
                  <p className="text-xs text-gray-500">High occupancy</p>
                  <Progress value={(labData.currentStudents / labData.capacity) * 100} className="h-2 mt-2" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <AlertTriangle className="h-8 w-8 text-orange-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Active Alerts</p>
                  <p className="text-2xl font-bold text-orange-600">{labData.activeAlerts}</p>
                  <p className="text-xs text-gray-500">2 mobile usage, 1 eating detected</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Activity className="h-8 w-8 text-green-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Lab Utilization</p>
                  <p className="text-2xl font-bold text-green-600">{labData.utilization}%</p>
                  <p className="text-xs text-gray-500">Above average for this time</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Clock className="h-8 w-8 text-blue-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Session Duration</p>
                  <p className="text-2xl font-bold text-blue-600">{labData.sessionDuration}h</p>
                  <p className="text-xs text-gray-500">Average session today</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="activity">Activity Feed</TabsTrigger>
            <TabsTrigger value="snapshots">Hourly Snapshots</TabsTrigger>
            <TabsTrigger value="daily">Daily Summary</TabsTrigger>
            <TabsTrigger value="alerts">Alerts</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Current Lab Status */}
              <Card>
                <CardHeader>
                  <CardTitle>Current Lab Status</CardTitle>
                  <p className="text-sm text-gray-600">Real-time monitoring data</p>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Lab Capacity</span>
                    <span className="font-semibold">
                      {labData.currentStudents}/{labData.capacity} seats
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Camera Status</span>
                    <Badge variant="default">Online</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">AI Processing</span>
                    <Badge variant="default">Active</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Last Update</span>
                    <span className="text-sm text-gray-500">{labData.lastUpdate}</span>
                  </div>
                </CardContent>
              </Card>

              {/* Recent Violations */}
              <Card>
                <CardHeader>
                  <CardTitle>Recent Violations</CardTitle>
                  <p className="text-sm text-gray-600">Detected irregular activities</p>
                </CardHeader>
                <CardContent className="space-y-3">
                  {violations.map((violation) => (
                    <div key={violation.id} className="flex items-center space-x-3 p-3 bg-red-50 rounded-lg">
                      <div className="p-2 bg-red-100 rounded-full">
                        <violation.icon className="h-4 w-4 text-red-600" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">
                          {violation.type === "mobile_phone"
                            ? "Mobile phone usage detected"
                            : violation.type === "eating"
                              ? "Eating in lab detected"
                              : "Sleeping detected"}
                        </p>
                        <p className="text-xs text-gray-500">
                          {violation.location} - {violation.time}
                        </p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="daily" className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Daily Summary</h2>
                <p className="text-sm text-gray-600">AI-generated analysis for 10/8/2025</p>
              </div>
              <Button variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Export Summary
              </Button>
            </div>

            {/* Daily Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {dailyStats.map((stat, index) => (
                <Card key={index}>
                  <CardContent className="p-6">
                    <div className="flex items-center">
                      <stat.icon className={`h-8 w-8 ${stat.color}`} />
                      <div className="ml-4">
                        <p className="text-sm font-medium text-gray-600">{stat.label}</p>
                        <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
                        <p className="text-xs text-gray-500">{stat.change}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* AI Summary */}
            <Card>
              <CardHeader>
                <div className="flex items-center">
                  <div className="p-2 bg-purple-100 rounded-lg mr-3">
                    <Activity className="h-6 w-6 text-purple-600" />
                  </div>
                  <div>
                    <CardTitle>AI-Generated Summary</CardTitle>
                    <p className="text-sm text-gray-600">Intelligent analysis of today's lab activity</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 leading-relaxed">
                  Today's lab session showed high engagement with 156 total student visits and a peak occupancy of 28
                  students. The lab maintained a healthy 78% utilization rate throughout the day. However, there were 12
                  policy violations detected, primarily mobile phone usage (8 instances) and eating in the lab (4
                  instances). The busiest periods were during morning hours (9-10 AM) and afternoon sessions (2-4 PM).
                  Compared to yesterday, we saw a 12% increase in student attendance and a 3% decrease in violations,
                  indicating improved compliance. The lab's AI monitoring system performed optimally with 99.2% uptime
                  and accurate detection rates.
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="activity" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Live Activity Feed</CardTitle>
                <p className="text-sm text-gray-600">Real-time detection events</p>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg">
                    <Users className="h-5 w-5 text-blue-600" />
                    <div>
                      <p className="text-sm font-medium">Student entered lab</p>
                      <p className="text-xs text-gray-500">Seat 14 - 30 seconds ago</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3 p-3 bg-red-50 rounded-lg">
                    <Smartphone className="h-5 w-5 text-red-600" />
                    <div>
                      <p className="text-sm font-medium">Mobile phone detected</p>
                      <p className="text-xs text-gray-500">Seat 7 - 1 minute ago</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg">
                    <Users className="h-5 w-5 text-green-600" />
                    <div>
                      <p className="text-sm font-medium">Student left lab</p>
                      <p className="text-xs text-gray-500">Seat 22 - 2 minutes ago</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="snapshots" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Hourly Snapshots</CardTitle>
                <p className="text-sm text-gray-600">Captured images from lab cameras</p>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[...Array(8)].map((_, i) => (
                    <div key={i} className="aspect-video bg-gray-200 rounded-lg flex items-center justify-center">
                      <Camera className="h-8 w-8 text-gray-400" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="alerts" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Alert Management</CardTitle>
                <p className="text-sm text-gray-600">Configure and manage lab alerts</p>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {violations.map((violation) => (
                    <div key={violation.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <violation.icon className="h-5 w-5 text-red-600" />
                        <div>
                          <p className="font-medium">
                            {violation.type === "mobile_phone"
                              ? "Mobile Phone Usage"
                              : violation.type === "eating"
                                ? "Eating in Lab"
                                : "Sleeping Detected"}
                          </p>
                          <p className="text-sm text-gray-500">
                            {violation.location} - {violation.time}
                          </p>
                        </div>
                      </div>
                      <Button variant="outline" size="sm">
                        Resolve
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
