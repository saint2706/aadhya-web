import { useState, type CSSProperties, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { StudentContext } from '@/contexts/StudentContext'
import { answersForStudents, EMPLOYER } from '@/lib/roles'
import { authService } from '@/services/authService'
import { educatorApi } from '@/services/educatorApi'

function Page({ children }: { children: ReactNode }) {
  return (
    <main className='mx-auto flex min-h-screen max-w-md flex-col justify-center gap-4 p-6'>
      {children}
      <Link to='/' className='text-sm underline'>
        Back to home
      </Link>
    </main>
  )
}

/** Teachers, facilitators and parents choose a student before they answer or read scores. */
function StudentGate({
  children,
  answering = false,
}: {
  children: ReactNode
  answering?: boolean
}) {
  const user = authService.getUser()
  const forStudents = answersForStudents(user?.role)
  const storageKey = `chosen-student-${user?.id}`
  const [chosenId, setChosenId] = useState(() =>
    sessionStorage.getItem(storageKey)
  )
  const list = useQuery({
    queryKey: ['my-children', user?.id],
    queryFn: educatorApi.fetchMyChildren,
    enabled: forStudents,
  })
  const students = list.data?.filter(s => s.hasAccess) ?? []
  const student = students.find(s => s.id === chosenId)
  const results = useQuery({
    queryKey: ['lens-results', student?.id],
    queryFn: () => educatorApi.fetchLensResults(student!.id),
    enabled: answering && !!student,
  })

  if (user?.role === EMPLOYER) {
    return (
      <Page>
        <h1 className='text-2xl font-bold'>Not open to employers</h1>
        <p>Employer accounts can&apos;t answer about students or see scores.</p>
      </Page>
    )
  }
  if (!forStudents) return children

  if (!student) {
    const choose = (id: string) => {
      sessionStorage.setItem(storageKey, id)
      setChosenId(id)
    }
    return (
      <Page>
        <h1 className='text-2xl font-bold'>Choose a student</h1>
        {list.isLoading ? (
          <p role='status'>Loading students...</p>
        ) : list.isError ? (
          <div role='alert'>
            <p>Your students could not be loaded.</p>
            <Button onClick={() => list.refetch()}>Try again</Button>
          </div>
        ) : students.length === 0 ? (
          <p>
            No student is linked to you yet. A URF administrator manages links.
          </p>
        ) : (
          <ul className='space-y-2'>
            {students.map(s => (
              <li key={s.id}>
                <Button
                  variant='outline'
                  className='w-full justify-between'
                  onClick={() => choose(s.id)}
                >
                  <span>{s.name}</span>
                  <span className='text-muted-foreground'>{s.username}</span>
                </Button>
              </li>
            ))}
          </ul>
        )}
      </Page>
    )
  }

  // The old scoring keeps one answer per question, whoever gave it
  const replaces = answering && results.data?.scoringModel === 'LEGACY_SUM'
  return (
    <StudentContext.Provider value={student}>
      <div
        style={{ '--top-bar': replaces ? '4rem' : '2.5rem' } as CSSProperties}
      >
        <div className='flex h-[var(--top-bar)] items-center justify-between gap-2 border-b bg-background px-4 text-sm text-foreground'>
          <p>
            {answering ? 'Answering about ' : 'Showing '}
            <strong>{student.name}</strong>
            {!answering && '. "You" on these pages means the student.'}
            {replaces &&
              '. Your answer replaces any answer already saved for a question.'}
          </p>
          <Button
            variant='ghost'
            size='sm'
            onClick={() => {
              sessionStorage.removeItem(storageKey)
              setChosenId(null)
            }}
          >
            Change student
          </Button>
        </div>
        {/* New student, new page state */}
        <div key={student.id}>{children}</div>
      </div>
    </StudentContext.Provider>
  )
}

export default StudentGate
