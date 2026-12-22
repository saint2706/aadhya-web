import type React from 'react'
import { Navigate } from 'react-router-dom'
import { authService } from '@/services/authService'
import { isEducator, isUrfAdmin } from '@/lib/roles'

function EducatorRoute({
  children,
  allowAdmin = false,
}: {
  children: React.ReactNode
  allowAdmin?: boolean
}) {
  const isAuthenticated = authService.isAuthenticated()
  const user = authService.getUser()

  if (!isAuthenticated) {
    return <Navigate to='/login' replace />
  }

  if (!isEducator(user?.role) && !(allowAdmin && isUrfAdmin(user?.role))) {
    return <Navigate to='/' replace />
  }

  return children
}

export default EducatorRoute
