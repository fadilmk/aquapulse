import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Navbar from '../components/common/Navbar'
import Sidebar from '../components/common/Sidebar'
import { useAuth } from '../contexts/AuthContext'

export default function DashboardLayout({ role }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { currentUser, userRole, userProfile } = useAuth()
  const activeRole = role || userRole

  return (
    <div className="min-h-screen bg-abyssal-950">
      <Navbar onMenuClick={() => setSidebarOpen(!sidebarOpen)} role={activeRole} userProfile={userProfile} currentUser={currentUser} />
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} userRole={activeRole} />
      <main className="lg:ml-64 p-4 lg:p-8">
        <Outlet />
      </main>
    </div>
  )
}

