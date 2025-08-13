"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Users, Camera, AlertTriangle, Activity, LogOut, Monitor } from "lucide-react"

interface Lab {
  id: string
  name: string
  code: string
  capacity: number
  currentStudents: number
  utilization: number
  cameras: { online: number; total: number }
  alerts: number
  status: "active" | "inactive"
  ipRange: string
}

export default function Dashboard() {
  const [labs, setLabs] = useState<Lab[]>([])
  const [stats, setStats] = useState({
    totalStudents: 179,
    camerasOnline: 18,
    camerasTotal: 20,
    activeAlerts: 10,
    systemHealth: 90,
  })
  const router = useRouter()

  useEffect(() => {
    // Simulate fetching lab data
    const mockLabs: Lab[] = [
      {
        id: "1",
        name: "Computer Lab 1",
        code: "COMP_LAB_1",
        capacity: 30,
        currentStudents: 25,
        utilization: 83,
        cameras: { online: 2, total: 2 },
        alerts: 3,
        status: "active",
        ipRange: "192.168.1.101-102",
      },
      {
        id: "2",
        name: "Computer Lab 2",
        code: "COMP_LAB_2",
        capacity: 25,
        currentStudents: 18,
        utilization: 72,
        cameras: { online: 1, total: 2 },
        alerts: 1,
        status: "active",
        ipRange: "192.168.1.103-104",
      },
      {
        id: "3",
        name: "Computer Lab 3",
        code: "COMP_LAB_3",
        capacity: 28,
        currentStudents: 22,
        utilization: 79,
        cameras: { online: 2, total: 2 },
        alerts: 0,
        status: "active",
        ipRange: "192.168.1.105-106",
      },
      {
        id: "4",
        name: "Electronics Lab 1",
        code: "ELEC_LAB_1",
        capacity: 20,
        currentStudents: 15,
        utilization: 75,
        cameras: { online: 2, total: 2 },
        alerts: 2,
        status: "active",
        ipRange: "192.168.1.107-108",
      },
      {
        id: "5",
        name: "Electronics Lab 2",
        code: "ELEC_LAB_2",
        capacity: 22,
        currentStudents: 12,
        utilization: 55,
        cameras: { online: 1, total: 2 },
        alerts: 1,
        status: "active",
        ipRange: "192.168.1.109-110",
      },
      {
        id: "6",
        name: "Physics Lab 1",
        code: "PHYS_LAB_1",
        capacity: 35,
        currentStudents: 28,
        utilization: 80,
        cameras: { online: 2, total: 2 },
        alerts: 0,
        status: "active",
        ipRange: "192.168.1.111-112",
      },
    ]
    setLabs(mockLabs)
  }, [])

  const handleLabClick = (labId: string) => {
    router.push(`/lab/${labId}`)
  }

  const handleLogout = () => {
    router.push("/")
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Monitor className="h-8 w-8 text-blue-600 mr-3" />
              <h1 className="text-xl font-semibold text-gray-900">Select Laboratory</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-500">Choose a lab to monitor from 10 available laboratories</span>
              <Button variant="outline" onClick={() => router.push("/cameras")}>
                <Camera className="h-4 w-4 mr-2" />
                Manage Cameras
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
        {/* Overview Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Users className="h-8 w-8 text-blue-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Students</p>
                  <p className="text-2xl font-bold text-blue-600">{stats.totalStudents}</p>
                  <p className="text-xs text-gray-500">Across all labs</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Camera className="h-8 w-8 text-green-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Camera Status</p>
                  <p className="text-2xl font-bold text-green-600">
                    {stats.camerasOnline}/{stats.camerasTotal}
                  </p>
                  <p className="text-xs text-gray-500">Cameras online</p>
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
                  <p className="text-2xl font-bold text-orange-600">{stats.activeAlerts}</p>
                  <p className="text-xs text-gray-500">Require attention</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Activity className="h-8 w-8 text-purple-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">System Health</p>
                  <p className="text-2xl font-bold text-purple-600">{stats.systemHealth}%</p>
                  <p className="text-xs text-gray-500">Overall health</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Laboratory Selection */}
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-2">Laboratory Selection</h2>
          <p className="text-gray-600">Select a lab to view its detailed monitoring dashboard and camera feeds</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {labs.map((lab) => (
            <Card
              key={lab.id}
              className="cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => handleLabClick(lab.id)}
            >
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg">{lab.name}</CardTitle>
                    <p className="text-sm text-gray-500">
                      {lab.code} • Capacity: {lab.capacity}
                    </p>
                  </div>
                  <Badge variant={lab.status === "active" ? "default" : "secondary"}>{lab.status}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <Users className="h-4 w-4 text-blue-600 mr-2" />
                    <span className="text-sm text-gray-600">Current Students</span>
                  </div>
                  <span className="text-lg font-semibold text-blue-600">{lab.currentStudents}</span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <Activity className="h-4 w-4 text-green-600 mr-2" />
                    <span className="text-sm text-gray-600">Utilization</span>
                  </div>
                  <span className="text-lg font-semibold text-green-600">{lab.utilization}%</span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <Camera
                      className={`h-4 w-4 mr-2 ${lab.cameras.online === lab.cameras.total ? "text-green-600" : "text-red-600"}`}
                    />
                    <span className="text-sm text-gray-600">Cameras</span>
                  </div>
                  <span
                    className={`text-lg font-semibold ${lab.cameras.online === lab.cameras.total ? "text-green-600" : "text-red-600"}`}
                  >
                    {lab.cameras.online}/{lab.cameras.total}
                  </span>
                </div>

                <div className="text-xs text-gray-500">IP Range: {lab.ipRange}</div>

                {lab.alerts > 0 && (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <AlertTriangle className="h-4 w-4 text-red-600 mr-2" />
                      <span className="text-sm text-gray-600">Active Alerts</span>
                    </div>
                    <Badge variant="destructive">{lab.alerts}</Badge>
                  </div>
                )}

                <Progress value={lab.utilization} className="h-2" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
