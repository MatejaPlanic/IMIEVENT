import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Logovanje from './stranice/LogIn stranica/Logovanje';
import Registracija from './stranice/Register stranica/Registracija';
import Heder from './komponente/Heder';
import SearchBar from './stranice/PocetnaStrana/SearchBar';
import AppRoutes from './AppRoutes';
function App() {

  useEffect(() => {
    if (localStorage.getItem('ulogovan') === null) {
      localStorage.setItem('ulogovan', 'false');
    }
  }, []);

  return (
    <Router>
      <AppRoutes />
    </Router>
  );
}

export default App;
