import React from 'react'
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import VoterRegister from './components/VoterRegister'
import VoteBooth from './components/VoteBooth'
import Results from './components/Results'
import ErrorBoundary from './ErrorBoundary'

function Nav() {
  const navStyle = { display: 'flex', gap: '1rem', padding: '1rem', borderBottom: '1px solid #444' }
  return (
    <nav style={navStyle}>
      <Link to="/">Voter</Link>
      <Link to="/register">Inscription</Link>
      <Link to="/results">Résultats</Link>
    </nav>
  )
}

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <div style={{ maxWidth: 900, margin: '1rem auto', padding: '1rem' }}>
          <h1>e-Vote Frontend</h1>
          <Nav />
          <main style={{ marginTop: '1rem' }}>
            <Routes>
              <Route path="/" element={<VoteBooth />} />
              <Route path="/register" element={<VoterRegister />} />
              <Route path="/results" element={<Results />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </ErrorBoundary>
  )
}
