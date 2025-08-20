import { Routes, Route } from 'react-router-dom';
import PocetnaStrana from './stranice/PocetnaStrana/PocetnaStrana';
import PocetnaLogovan from './stranice/PocetnaStrana/PocetnaLogovan';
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
import PrivatnaRuta from './komponente/PrivatnaRuta';
import Karte from './stranice/Karte/Karte';
import { DogadjajProvider } from "./stranice/KreirajDogadjaj/DogadjajContext";
import KreirajDogadjajResursi from "./stranice/KreirajDogadjaj/KreirajDogadjajResursi";
import PregledUsluge from './stranice/Usluge/PregledUsluge';
import Novcanik from './stranice/Novcanik/Novcanik';
import RutaSign from './komponente/RutaSign';
import IzgledDogadjaj from './stranice/KreirajDogadjaj/IzgledDogadjaj';
import UslugeStranica from './stranice/Usluge/UslugeStranica';
import ProfilUsluge from './stranice/ProfilUsluge/ProfilUsluga';
import DogadjajKlik from './stranice/Dogadjaji/DogadjajKlik';
import KreirajMapu from './stranice/KreirajDogadjaj/KreirajMapu';
import VasiDogadjaji from './stranice/Dogadjaji/VasiDogadjaji';
import OmiljeniDogadjaji from './stranice/OmiljeniDogadjaji/OmiljeniDogadjaji';
import ProfilJavni from './stranice/Profil/ProfilJavni';
import Notifikacije from './stranice/Notifikacije/Notifikacije';
import DogadjajUredi from './stranice/Dogadjaji/DogadjajPrepravka';
import Validacija from './stranice/Validacije/Validacija';
import LosaValidacija from './stranice/Validacije/LosaValidacija';
import DogadjajMapaEditor from './stranice/Dogadjaji/DogadjajMapaEditor';
import Verify from './stranice/Register stranica/verify';

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<PocetnaStrana/>} />
      <Route path='/usluga/:id' element={<ProfilUsluge/>}></Route>
      <Route path="/kalendar" element={<PrivatnaRuta><Kalendar /></PrivatnaRuta>} />
      <Route path="/dogadjaji" element={<PrivatnaRuta><Dogadjaji /></PrivatnaRuta>} />
      <Route path="/kontakt" element={<PrivatnaRuta><Kontakt /></PrivatnaRuta>} />
      <Route path="/login" element={<RutaSign><Logovanje /></RutaSign>} />
      <Route path="/signup" element={<RutaSign><Registracija /></RutaSign>} />
      <Route path="/novi-dogadjaj" element={<PrivatnaRuta><NoviDogadjaj /></PrivatnaRuta>} />
      <Route path="/kreiraj-dogadjaj" element={<PrivatnaRuta><DogadjajProvider><KreirajDogadjaj /></DogadjajProvider></PrivatnaRuta>} />
      <Route path="/kreiraj-uslugu" element={<PrivatnaRuta><KreirajUslugu /></PrivatnaRuta>} />
      <Route path="/kreiraj-dogadjaj-mediji" element={<PrivatnaRuta><DogadjajProvider><KreirajDogadjajMediji /></DogadjajProvider></PrivatnaRuta>} />
      <Route path="/kreiraj-dogadjaj-karte" element={<PrivatnaRuta><DogadjajProvider><KreirajDogadjajKarte /></DogadjajProvider></PrivatnaRuta>} />
      <Route path="/kreiraj-dogadjaj-pregled" element={<PrivatnaRuta><DogadjajProvider><IzgledDogadjaj /></DogadjajProvider></PrivatnaRuta>} />
      <Route path="/interesovanja" element={<PrivatnaRuta><Interesovanja /></PrivatnaRuta>} />
      <Route path='/cene-usluge' element={<PrivatnaRuta><CeneUsluga/></PrivatnaRuta>}/>
      <Route path='/usluge' element={<PrivatnaRuta><Usluge/></PrivatnaRuta>}/>  
      <Route path='/mediji' element={<PrivatnaRuta><Mediji/></PrivatnaRuta>}/>  
      <Route path='/pocetna' element={<PrivatnaRuta><PocetnaLogovan/></PrivatnaRuta>}/>  
      <Route path='/profil' element={<PrivatnaRuta><Profil/></PrivatnaRuta>}/>  
      <Route path='/kasa' element={<PrivatnaRuta><Kasa/></PrivatnaRuta>}/>
      <Route path="/kreiraj-dogadjaj-resursi" element={<PrivatnaRuta><DogadjajProvider><KreirajDogadjajResursi /></DogadjajProvider></PrivatnaRuta>} />
      <Route path='/karte' element={<PrivatnaRuta><Karte/></PrivatnaRuta>}/>  
      <Route path='/pregled-usluge' element={<PrivatnaRuta><PregledUsluge/></PrivatnaRuta>}/>   
      <Route path='/novcanik' element={<PrivatnaRuta><Novcanik/></PrivatnaRuta>}/>
      <Route path='/sve-usluge' element={<PrivatnaRuta><UslugeStranica/></PrivatnaRuta>}/>
      <Route path='/dogadjaj/:id' element={<PrivatnaRuta><DogadjajKlik/></PrivatnaRuta>}/>
      <Route path='/vasi-dogadjaji' element={<PrivatnaRuta><VasiDogadjaji/></PrivatnaRuta>}/>
      <Route path="/omiljeni-dogadjaji" element={<PrivatnaRuta><OmiljeniDogadjaji/></PrivatnaRuta>}/>
      <Route path='/kreiraj-mapu' element={<PrivatnaRuta><DogadjajProvider><KreirajMapu/></DogadjajProvider></PrivatnaRuta>}/>
      <Route path='/profilJavni/:id' element={<PrivatnaRuta><ProfilJavni></ProfilJavni></PrivatnaRuta>}></Route>
      <Route path="/notifikacije" element={<PrivatnaRuta><Notifikacije/></PrivatnaRuta>}/>
      <Route path="/validate/success" element={<Validacija />} />
        <Route path="/validate/error" element={<LosaValidacija />} />
      <Route path='/dogadjaj-uredjivanje/:id' element={<PrivatnaRuta><DogadjajUredi></DogadjajUredi></PrivatnaRuta>}/>
      <Route path='/dogadjaj/:id/mapa' element={<PrivatnaRuta><DogadjajMapaEditor /></PrivatnaRuta>}/>
      <Route path='verify/:token' element={<Verify></Verify>}/>
   </Routes>
  );
}

export default AppRoutes;
