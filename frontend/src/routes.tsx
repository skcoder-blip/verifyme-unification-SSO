import { ReactNode, useRef } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from './store/store';
import { UsersT } from './pages/users/types';
// import storage from './utils/storage';
import { ROLES } from './constants';

import { ReviewLayout, SidebarLayout, SinglePaneLayout } from './theme/Layouts';

import LoginPage from './pages/login';
import UsersPageMemo from './pages/users';
import AnalyticsDashboard from './pages/analytics';
import ProjectPage from './pages/project';
import Review from './pages/review';
import ProjectConfiguration from './pages/project/ProjectConfiguration';
import UpdatePasswordPage from './pages/login/components/updatePassword';
import ForgotPasswordPage from './pages/login/components/forgetPassword';
import NewPasswordPage from './pages/login/components/newPassword';
import ResetPasswordPage from './pages/login/components/resetPassword';
import ReportDashboard from './pages/reports';
import DocumentConfiguration from './pages/project/DocumentConfiguration';
import DocumentTypeList from './pages/project/DocumentTypesList';
import AuditLogs from './pages/auditlogs';
import ReviewListPage from './pages/project/ReviewQueue';
import CompletedListPage from './pages/project/CompletedQueue';
import { cookies } from './utils/cookies';
import PendingFile from './pages/project/PendingFile';

let undefinedCount = 0;

const isAuthenticated = () => {
  return cookies.get('token') !== undefined;
  // return storage.getToken() !== null;
};

const ProtectedRoute = ({
  children,
  allowedRoles,
}: {
  children: ReactNode;
  allowedRoles: string[];
}) => {
  const userRole = useSelector(
    (state: RootState) => state.userDetailsSelection.user?.role
  );

  if (!userRole && !isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }

  if (isAuthenticated()) {
    if (
      userRole &&
      userRole !== 'superadmin' &&
      !allowedRoles.includes(userRole)
    ) {
      return <Navigate to={'/projects'} replace />;
    }

    if (
      userRole &&
      userRole === 'superadmin' &&
      !allowedRoles.includes(userRole)
    ) {
      return <Navigate to={'/users'} replace />;
    }

    const timer = setInterval(() => {
      if (!userRole) {
        undefinedCount++;

        if (undefinedCount >= 5) {
          // storage.clearToken();
          cookies.remove('token');
          return <Navigate to={'/login'} />;
        } else {
          clearInterval(timer);
        }
      } else {
        clearInterval(timer);
      }
    }, 1000);
  }

  return children;
};

const AppRouter = () => {
  const navigate = useNavigate();
  const userRef = useRef<UsersT | null>(null);
  useSelector(
    (state: RootState) => state.userDetailsSelection.user,
    (_, b) => {
      userRef.current = b;
      return true;
    }
  );

  return (
    <>
      <Routes>
        <Route path="/" element={<SinglePaneLayout />}>
          <Route
            path="/login"
            element={
              <LoginPage
                successLogin={(user) => {
                  const role = user?.role;
                  if (user?.forcePasswordReset) {
                    navigate('/updatepassword');
                  } else if (role === ROLES.SUPER_ADMIN) {
                    navigate('/users');
                  } else if (role === ROLES.ORG_ADMIN) {
                    navigate('/projects');
                  } else if (role === ROLES.QC_LEAD) {
                    navigate('/projects');
                  } else if (role === ROLES.QC_ANALYST) {
                    navigate('/projects');
                  }
                }}
              />
            }
          />
          <Route path="/forgetpassword" element={<ForgotPasswordPage />} />
          <Route
            path="/new-password/:token"
            element={
              <NewPasswordPage
                success={() => {
                  cookies.remove('token');
                  // storage.clearToken();
                  navigate('/login');
                }}
              />
            }
          />
          <Route
            path="/reset-password/:token"
            element={
              <ResetPasswordPage
                success={() => {
                  // storage.clearToken();
                  cookies.remove('token');
                  navigate('/login');
                }}
              />
            }
          />
          <Route index element={<Navigate to="/login" replace />} />
        </Route>
        <Route
          path="/"
          element={
            <ProtectedRoute
              allowedRoles={[
                'superadmin',
                'org_admin',
                'qc_lead',
                'qc_analyst',
              ]}
            >
              <SinglePaneLayout />
            </ProtectedRoute>
          }
        >
          <Route
            path="/updatepassword"
            element={
              <UpdatePasswordPage
                success={() => {
                  // storage.clearToken();
                  cookies.remove('token');
                  navigate('/login');
                }}
              />
            }
          />
          <Route index element={<Navigate to="/login" replace />} />
        </Route>
        <Route
          path="/"
          element={
            <ProtectedRoute
              allowedRoles={[
                'superadmin',
                'org_admin',
                'qc_lead',
                'qc_analyst',
              ]}
            >
              <SidebarLayout />
            </ProtectedRoute>
          }
        >
          <Route
            path="/projects"
            element={
              <ProtectedRoute
                allowedRoles={['org_admin', 'qc_lead', 'qc_analyst']}
              >
                <ProjectPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/users"
            element={
              <ProtectedRoute
                allowedRoles={['superadmin', 'org_admin', 'qc_lead']}
              >
                <UsersPageMemo />
              </ProtectedRoute>
            }
          />
          <Route
            path="/reports"
            element={
              <ProtectedRoute allowedRoles={['org_admin', 'qc_lead']}>
                <ReportDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/projects/create"
            element={
              <ProtectedRoute allowedRoles={['org_admin', 'qc_lead']}>
                <ProjectConfiguration />
              </ProtectedRoute>
            }
          />
          <Route
            path="/projects/completed/:projectId"
            element={
              <ProtectedRoute allowedRoles={['qc_lead', 'org_admin']}>
                <CompletedListPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/projects/review/:projectId"
            element={
              <ProtectedRoute allowedRoles={['qc_lead']}>
                <ReviewListPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/projects/update/:organizationId/:projectId"
            element={
              <ProtectedRoute allowedRoles={['org_admin', 'qc_lead']}>
                <ProjectConfiguration />
              </ProtectedRoute>
            }
          />
          <Route
            path="/documenttypes/create"
            element={
              <ProtectedRoute allowedRoles={['org_admin', 'qc_lead']}>
                <DocumentConfiguration />
              </ProtectedRoute>
            }
          />
          <Route
            path="/analytics"
            element={
              <ProtectedRoute allowedRoles={['org_admin', 'qc_lead']}>
                <AnalyticsDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/projects/:projectId/document/:documentId"
            element={
              <ProtectedRoute allowedRoles={['org_admin', 'qc_lead']}>
                <DocumentConfiguration />
              </ProtectedRoute>
            }
          />
          <Route
            path="/documenttypes/:documentId"
            element={
              <ProtectedRoute allowedRoles={['org_admin', 'qc_lead']}>
                <DocumentConfiguration />
              </ProtectedRoute>
            }
          />
          <Route
            path="/documenttypes"
            element={
              <ProtectedRoute allowedRoles={['org_admin', 'qc_lead']}>
                <DocumentTypeList />
              </ProtectedRoute>
            }
          />
          <Route
            path="/auditlogs"
            element={
              <ProtectedRoute
                allowedRoles={['superadmin', 'org_admin', 'qc_lead']}
              >
                <AuditLogs />
              </ProtectedRoute>
            }
          />
          <Route index element={<Navigate to="/login" replace />} />
        </Route>
        <Route
          path="/"
          element={
            <ProtectedRoute allowedRoles={['qc_lead', 'qc_analyst']}>
              <ReviewLayout />
            </ProtectedRoute>
          }
        >
          <Route
            path="/:projectId/review/:statusAction/:fileId"
            element={<Review />}
          />
          <Route index element={<Navigate to="/login" replace />} />
        </Route>
          <Route
            path="/projects/pendingfiles/:projectId"
            element={
              <ProtectedRoute allowedRoles={['org_admin', 'qc_lead', 'qc_analyst']}>
                <PendingFile />
              </ProtectedRoute>
            }
          />
      </Routes>
    </>
  );
};

export default AppRouter;
