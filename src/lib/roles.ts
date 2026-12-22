// 'educator' and 'facilitator' come from older servers and logins saved in the browser
const EDUCATOR_ROLES = ['TEACHER', 'FACILITATOR', 'educator', 'facilitator']

export function isEducator(role?: string): boolean {
  return !!role && EDUCATOR_ROLES.includes(role)
}

export const EMPLOYER = 'EMPLOYER'

/** Roles that answer about, and read scores of, a student linked to them. */
export function answersForStudents(role?: string): boolean {
  return isEducator(role) || role === 'PARENT'
}

export function isUrfAdmin(role?: string): boolean {
  return role === 'URF_ADMIN'
}
