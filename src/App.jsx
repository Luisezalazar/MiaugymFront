import React from 'react'
import { Route, Routes } from 'react-router-dom'
import { Home } from './pages/home/Home'
import { Navbar } from './component/Navbar'
import { MyRoutine } from './pages/routine/MyRoutine'
import { Exercises } from './pages/routine/Exercises'
import { CreateRoutine } from './pages/routine/CreateRoutine'
import { Footer } from './component/Footer'
import { SeeRoutine } from './pages/routine/SeeRoutine'
import { Register } from './pages/logIn/Register'
import { LogIn } from './pages/logIn/LogIn'
import { AuthProvider } from './context/AuthContext'
import { ProtectedRoute } from './services/ProtectedRoute'
import { Calculator } from './pages/calculator/Calculator'
import { EditRoutine } from './pages/routine/EditRoutine'
import { FoodDistribution } from './pages/food/FoodDistribution'
import { CaloricSurplus } from './pages/food/CaloricSurplus'
import { CaloricDeficit } from './pages/food/CaloricDeficit'
import { Maintenance } from './pages/food/Maintenance'
import { CalculatorFoods } from './pages/calculator/CalculatorFoods'
import { CreateGoal } from './pages/weightgoal/CreateGoal'
import { WeightGoal } from './pages/weightgoal/WeightGoal'
import { EditGoal } from './pages/weightgoal/EditGoal'
import { Progress } from './pages/progress/Progress'
import { OfflineBadge } from './component/OfflineBadge'
import { BottomNav } from './component/nav/BottomNav'
import { ScrollToTop } from './component/nav/ScrollToTop'

export const App = () => {
  return (
    <>
      <AuthProvider>
        <ScrollToTop />
        <Navbar></Navbar>
        <main className='app-main bg-surface text-ink'>
          <Routes>
            {/* Home */}
            <Route path="/home" element={<ProtectedRoute><Home /></ProtectedRoute>} />
            {/* Routine */}
            <Route path='/myRoutine' element={<ProtectedRoute><MyRoutine /></ProtectedRoute>} />
            <Route path='/exercises' element={<ProtectedRoute><Exercises /></ProtectedRoute>} />
            <Route path='/createRoutine' element={<ProtectedRoute><CreateRoutine /></ProtectedRoute>} />
            <Route path='/seeRoutine/:id' element={<ProtectedRoute><SeeRoutine /></ProtectedRoute>} />
            <Route path='/editRoutine/:id' element={<ProtectedRoute><EditRoutine /></ProtectedRoute>} />
            {/* Calculator */}
            <Route path='/calculator' element={<ProtectedRoute><Calculator /></ProtectedRoute>} />
            <Route path='/calculatorFoods' element={<ProtectedRoute><CalculatorFoods /></ProtectedRoute>} />
            {/* Food */}
            <Route path='/food' element={<ProtectedRoute><FoodDistribution /></ProtectedRoute>} />
            <Route path='/superavit' element={<ProtectedRoute>< CaloricSurplus /></ProtectedRoute>} />
            <Route path='/deficit' element={<ProtectedRoute><CaloricDeficit /></ProtectedRoute>} />
            <Route path='/maintenance' element={<ProtectedRoute><Maintenance /></ProtectedRoute>} />
            {/* Weight goal */}
            <Route path='/goal' element={<ProtectedRoute><WeightGoal /></ProtectedRoute>} />
            <Route path='/createGoal' element={<ProtectedRoute><CreateGoal /></ProtectedRoute>} />
            <Route path='/editGoal/:id' element={<ProtectedRoute><EditGoal /></ProtectedRoute>} />
            {/* Seguimiento */}
            <Route path='/progress' element={<ProtectedRoute><Progress /></ProtectedRoute>} />
            {/* Login */}
            <Route path='/*' element={<LogIn />} />
            <Route path='/signup' element={<Register />} />
            <Route path='/login' element={<LogIn />} />
          </Routes>
        </main>
        <Footer />

        {/* Pestañas del celular. Va despues del footer porque incluye un
            espaciador que tiene que quedar al final de la pagina. */}
        <BottomNav />

        {/* Avisa si quedaron entrenamientos sin subir */}
        <OfflineBadge />
      </AuthProvider>
    </>
  )
}
