import { useState } from 'react'
import './App.css'
import Dashboard from './components/Dashboard'
import SimulationScreen from './components/SimulationScreen'
import HeatmapAnalysis from './components/HeatmapAnalysis'
import SalesAnalysis from './components/SalesAnalysis'

function App() {
  const [currentScreen, setCurrentScreen] = useState('dashboard')

  const renderScreen = () => {
    switch (currentScreen) {
      case 'dashboard':
        return <Dashboard onNavigate={setCurrentScreen} />
      case 'simulation':
        return <SimulationScreen onNavigate={setCurrentScreen} />
      case 'heatmap':
        return <HeatmapAnalysis onNavigate={setCurrentScreen} />
      case 'sales':
        return <SalesAnalysis onNavigate={setCurrentScreen} />
      default:
        return <Dashboard onNavigate={setCurrentScreen} />
    }
  }

  return (
    <div className="app">
      {renderScreen()}
    </div>
  )
}

export default App
