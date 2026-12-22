import type React from 'react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { adminApi, type ScoreChangeRequest } from '@/services/adminApi'
import { authService } from '@/services/authService'

const INTELLIGENCE_LABELS: Record<string, string> = {
  spa: 'Spatial',
  kin: 'Bodily-kinesthetic',
  log: 'Logical-mathematical',
  lin: 'Linguistic',
  mus: 'Musical',
  inter: 'Interpersonal',
  intra: 'Intrapersonal',
  nat: 'Naturalistic',
}

const STATUS_LABELS: Record<ScoreChangeRequest['status'], string> = {
  PENDING: 'Waiting',
  CONFIRM_NEEDED: 'Needs a second administrator',
  APPLIED: 'Applied',
  REJECTED: 'Rejected',
}

type Action = 'Apply' | 'Confirm' | 'Reject'

export default function ScoreChanges() {
  const adminId = authService.getUser()?.id
  const [personId, setPersonId] = useState('')
  const [open, setOpen] = useState<{
    action: Action
    request: ScoreChangeRequest
  } | null>(null)
  // The password (Apply, Confirm) or the optional reason (Reject)
  const [text, setText] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const persons = useQuery({
    queryKey: ['admin', 'persons'],
    queryFn: adminApi.fetchPersons,
  })
  const requests = useQuery({
    queryKey: ['admin', 'score-changes', personId],
    queryFn: () => adminApi.fetchScoreChanges(personId),
    enabled: !!personId,
    staleTime: 0,
  })
  const loadError = persons.error ?? requests.error

  const nameOf = (id: string) =>
    persons.data?.find(person => person.id === id)?.name ?? 'Unknown'

  const show = (action: Action, request: ScoreChangeRequest) => {
    setText('')
    setError('')
    setOpen({ action, request })
  }

  const close = () => {
    setText('')
    setOpen(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!open) return
    const { action, request } = open
    setSubmitting(true)
    setError('')
    try {
      if (action === 'Apply') await adminApi.applyScoreChange(request.id, text)
      else if (action === 'Confirm')
        await adminApi.confirmScoreChange(request.id, text)
      else await adminApi.rejectScoreChange(request.id, text)
      close()
    } catch (err) {
      if (action !== 'Reject') setText('')
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setSubmitting(false)
      // Also after an error: another administrator may have handled it already
      void requests.refetch()
    }
  }

  return (
    <main className='mx-auto max-w-6xl p-6'>
      <div className='mb-6 flex items-start justify-between'>
        <div>
          <h1 className='text-3xl font-bold text-foreground'>Score changes</h1>
          <p className='mt-1 text-muted-foreground'>
            Requests to change a student&apos;s score by hand.
          </p>
        </div>
        <div className='flex gap-2'>
          <Button variant='outline' asChild>
            <Link to='/dashboard/assessments'>Assessments</Link>
          </Button>
          <Button variant='outline' asChild>
            <Link to='/'>Home</Link>
          </Button>
        </div>
      </div>

      <div className='mb-6 max-w-sm space-y-2'>
        <Label htmlFor='student'>Student</Label>
        <select
          id='student'
          value={personId}
          onChange={e => setPersonId(e.target.value)}
          disabled={!persons.data}
          className='h-10 w-full rounded-md border border-input bg-background px-3 text-sm'
        >
          <option value=''>
            {persons.isLoading ? 'Loading students...' : 'Choose a student'}
          </option>
          {persons.data
            ?.filter(person => person.role === 'STUDENT')
            .map(person => (
              <option key={person.id} value={person.id}>
                {person.name}
                {person.username ? ` (${person.username})` : ''}
              </option>
            ))}
        </select>
      </div>

      {loadError && (
        <p role='alert' className='mb-4 text-destructive'>
          {loadError.message}
        </p>
      )}
      {personId && requests.isLoading && (
        <p className='text-muted-foreground'>Loading requests...</p>
      )}
      {requests.data?.length === 0 && (
        <p className='text-muted-foreground'>
          No score change requests for this student.
        </p>
      )}
      {!!requests.data?.length && (
        <div className='rounded-lg border'>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Intelligence</TableHead>
                <TableHead>Change</TableHead>
                <TableHead>Reason</TableHead>
                <TableHead>Requested by</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className='text-right'>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {requests.data.map(request => (
                <TableRow key={request.id}>
                  <TableCell>
                    {INTELLIGENCE_LABELS[request.intelligence] ??
                      request.intelligence}
                  </TableCell>
                  <TableCell>
                    {Number(request.currentValue)} to{' '}
                    {Number(request.requestedValue)}
                  </TableCell>
                  <TableCell className='whitespace-normal'>
                    {request.reason}
                  </TableCell>
                  <TableCell>
                    {nameOf(request.requestedBy)},{' '}
                    {new Date(request.requestedAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell className='whitespace-normal'>
                    {STATUS_LABELS[request.status]}
                    {request.rejectedReason && `: ${request.rejectedReason}`}
                  </TableCell>
                  <TableCell>
                    <div className='flex justify-end gap-2'>
                      {request.status === 'PENDING' && (
                        <Button
                          size='sm'
                          onClick={() => show('Apply', request)}
                        >
                          Apply
                        </Button>
                      )}
                      {request.status === 'CONFIRM_NEEDED' &&
                        (request.appliedBy === adminId ? (
                          <span className='self-center text-sm text-muted-foreground'>
                            Another administrator must confirm
                          </span>
                        ) : (
                          <Button
                            size='sm'
                            onClick={() => show('Confirm', request)}
                          >
                            Confirm
                          </Button>
                        ))}
                      {(request.status === 'PENDING' ||
                        request.status === 'CONFIRM_NEEDED') && (
                        <Button
                          size='sm'
                          variant='outline'
                          onClick={() => show('Reject', request)}
                        >
                          Reject
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={!!open} onOpenChange={isOpen => !isOpen && close()}>
        {open && (
          <DialogContent aria-describedby={undefined}>
            <DialogHeader>
              <DialogTitle>{open.action} score change</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className='space-y-4'>
              <p>
                {nameOf(open.request.personId)},{' '}
                {INTELLIGENCE_LABELS[open.request.intelligence] ??
                  open.request.intelligence}
                : {Number(open.request.currentValue)} to{' '}
                {Number(open.request.requestedValue)}
              </p>
              {open.action === 'Apply' &&
                Number(open.request.requestedValue) <
                  Number(open.request.currentValue) && (
                  <p className='text-sm text-muted-foreground'>
                    This lowers the score, so a second administrator must
                    confirm it before it counts.
                  </p>
                )}
              <div className='space-y-2'>
                <Label htmlFor='dialog-text'>
                  {open.action === 'Reject'
                    ? 'Reason (optional)'
                    : 'Your password'}
                </Label>
                <Input
                  key={open.action}
                  id='dialog-text'
                  type={open.action === 'Reject' ? 'text' : 'password'}
                  autoComplete='off'
                  value={text}
                  onChange={e => setText(e.target.value)}
                  maxLength={open.action === 'Reject' ? 2000 : undefined}
                  required={open.action !== 'Reject'}
                />
              </div>
              {error && (
                <p role='alert' className='text-sm text-destructive'>
                  {error}
                </p>
              )}
              <DialogFooter>
                <Button type='button' variant='outline' onClick={close}>
                  Cancel
                </Button>
                <Button type='submit' disabled={submitting}>
                  {submitting ? 'Saving...' : open.action}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        )}
      </Dialog>
    </main>
  )
}
