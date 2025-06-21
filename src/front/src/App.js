import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Logovanje from './stranice/LogIn stranica/Logovanje';
import Registracija from './stranice/Register stranica/Registracija';
import Heder from './komponente/Heder';
import SearchBar from './komponente/SearchBar';


function App() {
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
