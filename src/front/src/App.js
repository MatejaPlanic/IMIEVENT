import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import AppRoutes from './AppRoutes';
import { StepProvider } from './stranice/Usluge/StepContext';
import './App.css';
function App() {
  return (
  <StepProvider>
    <Router>
      <AppRoutes/>
    </Router>
   </StepProvider>
  );
}

export default App;
