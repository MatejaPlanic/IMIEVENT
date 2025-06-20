import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Logovanje from './stranice/Logovanje';
import Registracija from './stranice/Registracija';

function App() {
  return (
   <Router>
      <Routes>
        {/* <Route path="/" element={<Logovanje />} /> */}
        <Route path="/" element={<Registracija/>}/>
      </Routes>
    </Router>
  );
}

export default App;
