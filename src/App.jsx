import React from 'react'
import { Route, Routes } from 'react-router-dom';
import Home from './pages/Home';
import MyResultPage from './pages/MyResultPage';
import Navbar from './components/Navbar.jsx';
import Login from './components/Login.jsx'
import Signup from './components/Signup.jsx'

function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/result" element={<MyResultPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
      </Routes>
    </>
  )
}

export default App
