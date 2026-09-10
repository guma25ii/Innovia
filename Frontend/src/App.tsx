import { useState } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import MainLayout from './views/MainLayout'
import DashboardPage from './views/DashboardPage';
import AdminPage from './views/AdminPage';
import CalendarPage from './views/CalendarPage';
import LoginPage from './views/LoginPage';
import RegisteringPage from './views/Registering';
import './App.css'
import { useBookingEvents } from './ts/useBookingEvents'
import { AuthProvider } from './ts/types/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// TODO: hämta från inloggad användare när auth finns
const CURRENT_USER_ID = '1'
const CURRENT_USER_IS_ADMIN = true



function App() {
  const [log, setLog] = useState<string[]>([])
  const add = (msg: string) => setLog((p) => [...p, msg])

  useBookingEvents(
    {
      onCreated: (b) => add(`Skapad: ${b.resourceName} kl ${b.startTime}`),
      onCancelled: (b) => add(`Avbokad: ${b.resourceName}`),
      onDeleted: (b) => add(`Borttagen av admin: ${b.resourceName}`),
    },
    CURRENT_USER_ID,
    CURRENT_USER_IS_ADMIN,
  )

  return (
    <AuthProvider>
    <>
      <h1>Innovia</h1>
      <h2>Realtidshändelser (debug)</h2>
      <ul>{log.map((e, i) => <li key={i}>{e}</li>)}</ul>

      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisteringPage />} />
          
          <Route path="/" element={ 
            <ProtectedRoute>
            <MainLayout /> 
            </ProtectedRoute>}>

            <Route path="admin" element={ <ProtectedRoute requiredRole='Admin'>
              <AdminPage/> 
              </ProtectedRoute>} 
              />
              
            <Route index element={<DashboardPage />} />
            <Route path="calendar" element={<CalendarPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </>
    </AuthProvider>
  )
}


export default App
