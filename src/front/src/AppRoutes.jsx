import { Routes, Route } from 'react-router-dom';
import PocetnaStrana from './stranice/PocetnaStrana/PocetnaStrana';
import PocetnaLogovan from './stranice/PocetnaStrana/PocetnaLogovan';
import Kalendar from './stranice/Kalendar/Kalendar';
import Dogadjaji from './stranice/Dogadjaji/Dogadjaji';
import Kontakt from './stranice/Kontakt/Kontakt';
import Logovanje from './stranice/LogIn stranica/Logovanje';
import Registracija from './stranice/Register stranica/Registracija';
import Usluge from './stranice/Usluge/Usluge';
import CeneUsluga from './stranice/Usluge/CeneUsluge'
import Mediji from './stranice/Usluge/Mediji';
import Interesovanja from './komponente/Interesovanja';
function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<PocetnaStrana/>} />
      <Route path="/kalendar" element={<Kalendar />} />
      <Route path="/dogadjaji" element={<Dogadjaji />} />
      <Route path="/kontakt" element={<Kontakt />} />
      <Route path="/login" element={<Logovanje />} />
      <Route path="/signup" element={<Registracija />} />
      <Route path='/cene-usluge' element={<CeneUsluga/>}/>
      <Route path='/usluge' element={<Usluge/>}/>  
      <Route path='/mediji' element={<Mediji/>}/>  
      <Route path="/interesovanja" element={<Interesovanja />} />  
    </Routes>
  )
}

export default AppRoutes;
