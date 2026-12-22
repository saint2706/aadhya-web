import { createContext, useContext } from 'react'
import type { Child } from '@/services/educatorApi'

/** The student an adult chose; null when people look at their own pages. */
export const StudentContext = createContext<Child | null>(null)

export const useChosenStudent = () => useContext(StudentContext)
