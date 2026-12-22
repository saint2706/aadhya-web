// 'educator' and 'facilitator' come from older servers and logins saved in the browser
const EDUCATOR_ROLES = ['TEACHER', 'FACILITATOR', 'educator', 'facilitator']

export function isEducator(role?: string): boolean {
  return !!role && EDUCATOR_ROLES.includes(role)
}

export function isUrfAdmin(role?: string): boolean {
  return role === 'URF_ADMIN'
}
