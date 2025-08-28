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
      if (localStorage.getItem("ulogovan") === null) {
        localStorage.setItem("ulogovan", "false");
      }

      if(localStorage.getItem("token") === null)
      {
         localStorage.setItem("token", "");
      }
    }, []);

  return (
    <div id='pocetna'>
      <div>
      <Heder></Heder>
     
      <Kategorije/>
      <Aktivizam/>
      <InteresovanjaZuto/>
      </div>
      <Footer></Footer>
    </div>
  );
}

export default PocetnaStrana;