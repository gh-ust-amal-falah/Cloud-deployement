import './App.css'
import { useState } from 'react'
import DeploymentForm from './components/DeploymentForm'
import ApprovalsPanel from './components/ApprovalsPanel'
import TimelineView from './components/TimelineView'
import Signin from './pages/signin'
import { isAuthenticated, signOut, getUserRole } from './auth'

function App() {
  const [authed, setAuthed] = useState<boolean>(() => isAuthenticated())
  const userRole = getUserRole()
  const [view, setView] = useState<'submit' | 'approvals' | 'timeline'>(() => userRole === 'admin' ? 'approvals' : 'submit')

  if (!authed) {
    return <Signin onSuccess={() => setAuthed(true)} />
  }

  return (
    <div className="app">
      <header className="header">
        <h1>Deployment Approvals</h1>
        <nav>
          {userRole !== 'admin' && <button onClick={() => setView('submit')}>Submit Deployment</button>}
          {userRole === 'admin' && <button onClick={() => setView('approvals')}>Approvals</button>}
          <button onClick={() => setView('timeline')}>Timeline</button>
          <button onClick={() => { signOut(); setAuthed(false) }} style={{marginLeft:12}}>Sign out</button>
        </nav>
      </header>

      <main className="content">
        {view === 'submit' && userRole !== 'admin' && <DeploymentForm userRole={userRole} />}
        {view === 'approvals' && userRole === 'admin' && <ApprovalsPanel />}
        {view === 'timeline' && <TimelineView />}
      </main>

      <footer className="footer">Product Deployment</footer>
    </div>
  )
}

export default App
