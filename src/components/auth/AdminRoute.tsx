import type React from 'react'
import { Navigate } from 'react-router-dom'
import { authService } from '@/services/authService'

function AdminRoute({ children }: { children: React.ReactNode }) {
  if (!authService.isAuthenticated()) {
    return <Navigate to='/login' replace />
  }

  if (authService.getUser()?.role !== 'URF_ADMIN') {
    return <Navigate to='/' replace />
  }

  return children
}

export default AdminRoute
