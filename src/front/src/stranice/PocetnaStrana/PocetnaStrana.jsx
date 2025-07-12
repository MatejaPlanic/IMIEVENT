import { useEffect } from "react";
import SearchBar from './SearchBar';
import Heder from '../../komponente/Heder';
import Kategorije from './Kategorije';
import Aktivizam from './Aktivizam';
import Footer from '../../komponente/Footer'
import InteresovanjaZuto from '../../komponente/DogadjajiInteresovanja';
import './Aktivizam.css'
import KarticaSaDogadjajem from './KarticaSaDogadjajem';


function PocetnaStrana() {
  useEffect(() => {
      if (sessionStorage.getItem("ulogovan") === null) {
        sessionStorage.setItem("ulogovan", "false");
      }

      if(sessionStorage.getItem("token") === null)
      {
         sessionStorage.setItem("token", "");
      }
    }, []);

  return (
    <div id='pocetna'>
      <div>
      <Heder></Heder>
      <SearchBar/>
      <Kategorije/>
      <Aktivizam/>
      <InteresovanjaZuto/>
      <KarticaSaDogadjajem/>
      </div>
      <Footer></Footer>
    </div>
  );
}

export default PocetnaStrana;