import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { ContactProvider } from './context/ContactContext'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Videos from './pages/Videos'
import Gallery from './pages/Gallery'
import Admin from './pages/Admin'
import Footer from './components/Footer'
import ContactButton from './components/ContactButton'
import './App.css'

function App() {
  return (
    <ContactProvider>
      <Router>
        <div className="App">
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/videos" element={<Videos />} />
            <Route path="/gallery" element={<Gallery />} />
            <Route path="/admin" element={<Admin />} />
          </Routes>
          <Footer />
          <ContactButton />
        </div>
      </Router>
    </ContactProvider>
  )
}

export default App

