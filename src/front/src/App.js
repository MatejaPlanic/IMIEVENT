import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Logovanje from './stranice/LogIn stranica/Logovanje';
import Registracija from './stranice/Register stranica/Registracija';
import Heder from './komponente/Heder';
import { useEffect } from 'react';

function App() {

  useEffect(() => {
    if (localStorage.getItem('ulogovan') === null) {
      localStorage.setItem('ulogovan', 'false');
    }
  }, []);

  return (
    <>
      <Heder />
      <SearchBar/>
      /*<Router>
      <Routes>
        <Route path="/" element={<Logovanje />} />  
        <Route path="/" element={<Registracija/>}/> 
      </Routes>
    </Router>*/
    </>
  );
}

export default App;
