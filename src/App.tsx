import {
  BrowserRouter,
  HashRouter,
  Navigate,
  Route,
  Routes,
} from 'react-router-dom'

import MilitaryBranchAppLayout from './military_branch_app_layout'
import MilitaryBranchLenta from './pages/military_branch_lenta'
import MilitaryBranchTile from './pages/military_branch_tile'
import MilitaryBranchLogin from './pages/military_branch_login'
import MilitaryBranchAdd from './pages/military_branch_add'
import { useAppSelector } from './store/military_branch_hooks'

const isMockMode = import.meta.env.VITE_MOCK_MODE === 'true'

const Router = isMockMode ? HashRouter : BrowserRouter

function App() {
  const isAuthenticated = useAppSelector(
    (state) => state.militaryBranchUser.isAuthenticated
  )

  return (
    <Router>
      <Routes>
        <Route element={<MilitaryBranchAppLayout />}>

          <Route
            path="/add"
            element={
              isMockMode
                ? <Navigate to="/tile" replace />
                : isAuthenticated
                  ? <MilitaryBranchAdd />
                  : <Navigate to="/login" replace />
            }
          />

          <Route path="/" element={<Navigate to="/tile" replace />} />

          <Route
            path="/feed"
            element={<Navigate to="/feed/1" replace />}
          />

          <Route path="/feed/:id" element={<MilitaryBranchLenta />} />

          <Route path="/tile" element={<MilitaryBranchTile />} />

          <Route
            path="/login"
            element={
              isMockMode
                ? <Navigate to="/tile" replace />
                : <MilitaryBranchLogin />
            }
          />

        </Route>
      </Routes>
    </Router>
  )
}

export default App