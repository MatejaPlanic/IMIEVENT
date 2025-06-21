import { Routes, Route } from 'react-router-dom';
import PocetnaStrana from './stranice/PocetnaStrana/PocetnaStrana';
import Kalendar from './stranice/Kalendar/Kalendar';
import Dogadjaji from './stranice/Dogadjaji/Dogadjaji';
import Kontakt from './stranice/Kontakt/Kontakt';
import SignUp from './stranice/SignUp/SignUp';
import LogIn from './stranice/LogIn/LogIn';

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<PocetnaStrana />} />
      <Route path="/kalendar" element={<Kalendar />} />
      <Route path="/dogadjaji" element={<Dogadjaji />} />
      <Route path="/kontakt" element={<Kontakt />} />
      <Route path="/login" element={<LogIn />} />
      <Route path="/signup" element={<SignUp />} /> 
    </Routes>
  );
}

export default AppRoutes;
