import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { ApiError } from '@/lib/axios'
import { educatorApi, type LensReport } from '@/services/educatorApi'

interface ChildData {
  id: string
  name: string
  username: string
  yob: number
  role: string
}

// The old scoring refuses a report until every statement is answered, and sends the counts
function lensErrorMessage(err: unknown): string {
  if (err instanceof ApiError && err.status === 422) {
    const { answeredCount, requiredCount } = (err.data ?? {}) as {
      answeredCount?: number
      requiredCount?: number
    }
    if (answeredCount !== undefined && requiredCount !== undefined) {
      return `${answeredCount} of ${requiredCount} Lens statements answered. Results appear when all are answered.`
    }
  }
  return 'Lens results could not be loaded.'
}

export default function ChildProfile() {
  const { childId } = useParams<{ childId: string }>()
  const navigate = useNavigate()
  const [child, setChild] = useState<ChildData | null>(null)
  const [report, setReport] = useState<LensReport | null>(null)
  const [lensMessage, setLensMessage] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!childId) return

    const load = async () => {
      const [childData, reportData] = await Promise.allSettled([
        educatorApi.fetchChildById(childId),
        educatorApi.fetchLensReport(childId),
      ])

      if (childData.status === 'fulfilled') {
        setChild(childData.value)
      }
      if (reportData.status === 'fulfilled') {
        setReport(reportData.value)
      } else {
        setLensMessage(lensErrorMessage(reportData.reason))
      }
      setLoading(false)
    }
    load()
  }, [childId])

  if (loading) {
    return (
      <div className='flex items-center justify-center py-20'>
        <p className='text-muted-foreground'>Loading profile...</p>
      </div>
    )
  }

  if (!child) {
    return (
      <div className='text-center py-20'>
        <p className='text-muted-foreground'>Child not found.</p>
        <Button
          variant='outline'
          className='mt-4'
          onClick={() => navigate('/dashboard/children')}
        >
          Back to Children
        </Button>
      </div>
    )
  }

  return (
    <div>
      {/* Back button + heading */}
      <div className='flex items-center gap-4 mb-6'>
        <Button
          variant='ghost'
          size='icon'
          onClick={() => navigate('/dashboard/children')}
        >
          <ArrowLeft className='size-4' />
        </Button>
        <div>
          <h1 className='text-3xl font-bold text-foreground'>{child.name}</h1>
          <p className='text-muted-foreground'>
            @{child.username} &middot; Born {child.yob} &middot; Age{' '}
            {new Date().getFullYear() - child.yob}
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className='text-lg'>Lens Results</CardTitle>
          {report?.answeredCount !== undefined && (
            <p className='text-sm text-muted-foreground'>
              {report.answeredCount} of {report.totalActiveStatements}{' '}
              statements answered
            </p>
          )}
        </CardHeader>
        <CardContent>
          {!report ? (
            <p className='text-sm text-muted-foreground'>{lensMessage}</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Intelligence</TableHead>
                  <TableHead>Score</TableHead>
                  <TableHead>Band</TableHead>
                  <TableHead>Guidance</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {report.domains.map(domain => (
                  <TableRow key={domain.legacyKey}>
                    <TableCell className='font-medium capitalize'>
                      {domain.legacyKey.toLowerCase().replace('_', '-')}
                    </TableCell>
                    <TableCell>{domain.score?.toFixed(1) ?? '-'}</TableCell>
                    <TableCell>
                      {domain.bandLabel ? (
                        <Badge variant='secondary'>{domain.bandLabel}</Badge>
                      ) : (
                        '-'
                      )}
                    </TableCell>
                    <TableCell className='text-muted-foreground whitespace-normal'>
                      {domain.guidance ?? '-'}
                      {domain.reCheckDue && ' Re-check due.'}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
