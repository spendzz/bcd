import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { HomePage } from './pages/HomePage'
import { TransferPage } from './pages/TransferPage'
import { InvestPage } from './pages/InvestPage'
import { MySpendzPage } from './pages/MySpendzPage'
import { ProfilePage } from './pages/ProfilePage'
import './index.css'

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/transfer" element={<TransferPage />} />
        <Route path="/invest" element={<InvestPage />} />
        <Route path="/spendzz" element={<MySpendzPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  )
}

export default App
