import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import AppRoutes from './AppRoutes';
import { StepProvider } from './stranice/Usluge/StepContext';
import { useDogadjaj } from './stranice/KreirajDogadjaj/DogadjajContext';
import 'leaflet/dist/leaflet.css';
import 'leaflet-draw/dist/leaflet.draw.css';
import './App.css';
function App() {
  return (
  <StepProvider>
    <Router>
      <useDogadjaj>
          <AppRoutes />
      </useDogadjaj>
    </Router>
   </StepProvider>
  );
}

export default App;
