import { BrowserRouter as Router } from 'react-router-dom';
import AppRoutes from './AppRoutes';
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
      <Router>
        <Heder/>
        <AppRoutes />
      </Router>
      
    </>
  );
}

export default App;
