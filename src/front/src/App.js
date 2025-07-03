import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Logovanje from './stranice/LogIn stranica/Logovanje';
import Registracija from './stranice/Register stranica/Registracija';
import Heder from './komponente/Heder';
import SearchBar from './stranice/PocetnaStrana/SearchBar';
import KarticaSaDogadjajem from './stranice/PocetnaStrana/KarticaSaDogadjajem';
import Footer from './komponente/Footer';
import NoviDogadjaj from './stranice/KreirajDogadjaj/NoviDogadjaj';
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
