import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthProvider'
import Layout from './components/Layout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import ProjectDetail from './pages/ProjectDetail'
import ProtectedRoute from './components/ProtectedRoute'
import Community from './pages/Community'
import Settings from './pages/Settings'
import UserProfile from './pages/UserProfile'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className='mobile-warning-modal'>
          <div className='mobile-modal-content'>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🖥️</div>
            <h2>Desktop Only</h2>
            <p>
              Orbit is designed for large screens to manage complex projects
              effectively.
            </p>
            <div className='mobile-divider'></div>
            <p className='mobile-sub'>
              Please switch to a laptop or maximize your window.
            </p>
          </div>
        </div>

        <Routes>
          <Route path='/login' element={<Login />} />
          <Route
            path='/'
            element={
              <ProtectedRoute>
                <Layout>
                  <Dashboard />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path='/project/:id'
            element={
              <ProtectedRoute>
                <Layout>
                  <ProjectDetail />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path='/community'
            element={
              <ProtectedRoute>
                <Layout>
                  <Community />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path='/settings'
            element={
              <ProtectedRoute>
                <Layout>
                  <Settings />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path='/user/:uid'
            element={
              <ProtectedRoute>
                <Layout>
                  <UserProfile />
                </Layout>
              </ProtectedRoute>
            }
          />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
