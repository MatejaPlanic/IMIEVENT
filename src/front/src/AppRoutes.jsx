import { Routes, Route } from 'react-router-dom';
import PocetnaStrana from './stranice/PocetnaStrana/PocetnaStrana';
import PocetnaLogovan from './stranice/PocetnaStrana/PocetnaLogovan';
import KarticaSaDogadjajem from './stranice/PocetnaStrana/KarticaSaDogadjajem';
import Kalendar from './stranice/Kalendar/Kalendar';
import Dogadjaji from './stranice/Dogadjaji/Dogadjaji';
import Kontakt from './stranice/Kontakt/Kontakt';
import Logovanje from './stranice/LogIn stranica/Logovanje';
import Registracija from './stranice/Register stranica/Registracija';
import NoviDogadjaj from "./stranice/KreirajDogadjaj/NoviDogadjaj";
import KreirajDogadjaj from "./stranice/KreirajDogadjaj/KreirajDogadjaj";
import KreirajUslugu from "./stranice/KreirajDogadjaj/KreirajUslugu";
import KreirajDogadjajMediji from "./stranice/KreirajDogadjaj/KreirajDogadjajMediji";
import KreirajDogadjajKarte from "./stranice/KreirajDogadjaj/KreirajDogadjajKarte";
import Usluge from './stranice/Usluge/Usluge';
import CeneUsluga from './stranice/Usluge/CeneUsluge'
import Mediji from './stranice/Usluge/Mediji';
import Interesovanja from './komponente/Interesovanja';
import Profil from './stranice/Profil/Profil';
import Kasa from './stranice/Korpa i Placanje/Kasa'
import Placanje from './stranice/Korpa i Placanje/Placanje'
function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<PocetnaStrana/>} />
      <Route path="/kalendar" element={<Kalendar />} />
      <Route path="/dogadjaji" element={<Dogadjaji />} />
      <Route path="/kontakt" element={<Kontakt />} />
      <Route path="/login" element={<Logovanje />} />
      <Route path="/signup" element={<Registracija />} />
      <Route path="/novi-dogadjaj" element={<NoviDogadjaj />} />
      <Route path="/kreiraj-dogadjaj" element={<KreirajDogadjaj />} />
      <Route path="/kreiraj-uslugu" element={<KreirajUslugu />} />
      <Route path="/kreiraj-dogadjaj-mediji" element={<KreirajDogadjajMediji />} />
      <Route path="/kreiraj-dogadjaj-karte" element={<KreirajDogadjajKarte />} />
      <Route path="/interesovanja" element={<Interesovanja />} />
      <Route path='/cene-usluge' element={<CeneUsluga/>}/>
      <Route path='/usluge' element={<Usluge/>}/>  
      <Route path='/mediji' element={<Mediji/>}/>  
      <Route path='/pocetna' element={<PocetnaLogovan/>}/>  
      <Route path='/profil' element={<Profil/>}/>  
      <Route path='/kasa' element={<Kasa/>}/>
      <Route path='/placanje' element={<Placanje/>}/>
   </Routes>
  );
}

export default AppRoutes;
