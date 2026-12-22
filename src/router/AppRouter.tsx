import { Routes, Route, Navigate } from 'react-router-dom'
import Home from '../pages/person/Home'
import Activities from '../pages/person/Activities'
import AssessmentStart from '../pages/person/AssessmentStart'
import AssessmentThankYou from '../pages/person/AssessmentThankYou'
import Pehchan from '../pages/person/Pehchan'
import PehchanDashboard from '../pages/person/pehchan/Dashboard'
import PehchanIntelligence from '../pages/person/pehchan/Intelligence'
import PehchanPhysical from '../pages/person/pehchan/Physical'
import PehchanStats from '../pages/person/pehchan/Stats'
import CareersOverview from '../pages/person/pehchan/careers/CareersOverview'
import IntelligenceSkills from '../pages/person/pehchan/careers/IntelligenceSkills'
import SkillsVocations from '../pages/person/pehchan/careers/SkillsVocations'
import NsqfRoles from '../pages/person/pehchan/careers/NsqfRoles'
import PlanOverview from '../pages/person/pehchan/plan/PlanOverview'
import PlanTopStrengths from '../pages/person/pehchan/plan/TopStrengths'
import PlanLearningStyles from '../pages/person/pehchan/plan/LearningStyles'
import PlanIntelligenceProfile from '../pages/person/pehchan/plan/IntelligenceProfile'
import PlanAllStrengths from '../pages/person/pehchan/plan/AllStrengths'
import Sajag from '../pages/person/Sajag'
import LensAssessment from '../pages/person/LensAssessment'
import Login from '../pages/common/Login'
import Presentation from '../pages/common/Presentation'
import Vision from '../pages/person/Vision'
import NotFound from '../pages/common/NotFound'
import ProtectedRoute from '../components/auth/ProtectedRoute'
import StudentGate from '../components/auth/StudentGate'
import EducatorRoute from '../components/auth/EducatorRoute'
import AdminRoute from '../components/auth/AdminRoute'
import DashboardLayout from '../components/layouts/DashboardLayout'
import Dashboard from '../pages/educator/Dashboard'
import Children from '../pages/educator/Children'
import ChildProfile from '../pages/educator/ChildProfile'
import Assessments from '../pages/educator/Assessments'
import AssessmentActivities from '../pages/educator/AssessmentActivities'
import AdminActivityEditor from '../pages/educator/AdminActivityEditor'
import ScoreChanges from '../pages/admin/ScoreChanges'

function AppRouter() {
  return (
    <Routes>
      <Route path='/login' element={<Login />} />

      {/* Educator dashboard routes; URF admins only get the assessments */}
      <Route
        path='/dashboard'
        element={
          <EducatorRoute allowAdmin>
            <DashboardLayout />
          </EducatorRoute>
        }
      >
        <Route
          index
          element={
            <EducatorRoute>
              <Dashboard />
            </EducatorRoute>
          }
        />
        <Route
          path='children'
          element={
            <EducatorRoute>
              <Children />
            </EducatorRoute>
          }
        />
        <Route
          path='children/:childId'
          element={
            <EducatorRoute>
              <ChildProfile />
            </EducatorRoute>
          }
        />
        <Route path='assessments' element={<Assessments />} />
        <Route
          path='assessments/:assessmentId/activities'
          element={<AssessmentActivities />}
        />
        <Route
          path='assessments/:assessmentId/activities/:activityId/edit'
          element={
            <AdminRoute>
              <AdminActivityEditor />
            </AdminRoute>
          }
        />
      </Route>

      <Route
        path='/admin/score-changes'
        element={
          <AdminRoute>
            <ScoreChanges />
          </AdminRoute>
        }
      />

      {/* Home page - main landing page after login */}
      <Route
        path='/'
        element={
          <ProtectedRoute>
            <Home />
          </ProtectedRoute>
        }
      />

      <Route
        path='/home'
        element={
          <ProtectedRoute>
            <Home />
          </ProtectedRoute>
        }
      />

      <Route path='/activities' element={<Navigate to='/' replace />} />

      <Route
        path='/assessment/:assessmentId/start'
        element={
          <ProtectedRoute>
            <StudentGate answering>
              <AssessmentStart />
            </StudentGate>
          </ProtectedRoute>
        }
      />

      <Route
        path='/assessment/:assessmentId/activity/:activityId'
        element={
          <ProtectedRoute>
            <StudentGate answering>
              <Activities />
            </StudentGate>
          </ProtectedRoute>
        }
      />

      <Route
        path='/assessment/:assessmentId/thank-you'
        element={
          <ProtectedRoute>
            <StudentGate answering>
              <AssessmentThankYou />
            </StudentGate>
          </ProtectedRoute>
        }
      />

      <Route
        path='/pehachan'
        element={
          <ProtectedRoute>
            <Pehchan />
          </ProtectedRoute>
        }
      />
      <Route
        path='/pehachan/dashboard'
        element={
          <ProtectedRoute>
            <StudentGate>
              <PehchanDashboard />
            </StudentGate>
          </ProtectedRoute>
        }
      />
      <Route
        path='/pehachan/dashboard/stats'
        element={
          <ProtectedRoute>
            <StudentGate>
              <PehchanStats />
            </StudentGate>
          </ProtectedRoute>
        }
      />
      <Route
        path='/pehachan/dashboard/careers'
        element={
          <ProtectedRoute>
            <StudentGate>
              <CareersOverview />
            </StudentGate>
          </ProtectedRoute>
        }
      />
      <Route
        path='/pehachan/dashboard/careers/intelligence-skills'
        element={
          <ProtectedRoute>
            <StudentGate>
              <IntelligenceSkills />
            </StudentGate>
          </ProtectedRoute>
        }
      />
      <Route
        path='/pehachan/dashboard/careers/skills-vocations'
        element={
          <ProtectedRoute>
            <StudentGate>
              <SkillsVocations />
            </StudentGate>
          </ProtectedRoute>
        }
      />
      <Route
        path='/pehachan/dashboard/careers/nsqf-roles'
        element={
          <ProtectedRoute>
            <StudentGate>
              <NsqfRoles />
            </StudentGate>
          </ProtectedRoute>
        }
      />
      <Route
        path='/pehachan/dashboard/plan'
        element={
          <ProtectedRoute>
            <StudentGate>
              <PlanOverview />
            </StudentGate>
          </ProtectedRoute>
        }
      />
      <Route
        path='/pehachan/dashboard/plan/overview'
        element={
          <ProtectedRoute>
            <StudentGate>
              <PlanOverview />
            </StudentGate>
          </ProtectedRoute>
        }
      />
      <Route
        path='/pehachan/dashboard/plan/strengths'
        element={
          <ProtectedRoute>
            <StudentGate>
              <PlanTopStrengths />
            </StudentGate>
          </ProtectedRoute>
        }
      />
      <Route
        path='/pehachan/dashboard/plan/styles'
        element={
          <ProtectedRoute>
            <StudentGate>
              <PlanLearningStyles />
            </StudentGate>
          </ProtectedRoute>
        }
      />
      <Route
        path='/pehachan/dashboard/plan/profile'
        element={
          <ProtectedRoute>
            <StudentGate>
              <PlanIntelligenceProfile />
            </StudentGate>
          </ProtectedRoute>
        }
      />
      <Route
        path='/pehachan/dashboard/plan/growth'
        element={
          <ProtectedRoute>
            <StudentGate>
              <PlanAllStrengths />
            </StudentGate>
          </ProtectedRoute>
        }
      />
      <Route
        path='/pehachan/intelligence/:attribute?'
        element={
          <ProtectedRoute>
            <StudentGate>
              <PehchanIntelligence />
            </StudentGate>
          </ProtectedRoute>
        }
      />
      <Route
        path='/pehachan/physical/:attribute?'
        element={
          <ProtectedRoute>
            <StudentGate>
              <PehchanPhysical />
            </StudentGate>
          </ProtectedRoute>
        }
      />
      <Route
        path='/sajag'
        element={
          <ProtectedRoute>
            <Sajag />
          </ProtectedRoute>
        }
      />
      <Route
        path='/lens'
        element={
          <ProtectedRoute>
            <LensAssessment />
          </ProtectedRoute>
        }
      />
      <Route path='/vision' element={<Vision />} />
      <Route path='/presentation' element={<Presentation />} />
      <Route path='*' element={<NotFound />} />
    </Routes>
  )
}

export default AppRouter
