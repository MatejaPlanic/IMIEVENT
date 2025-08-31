import { useEffect } from "react";
import SearchBar from './SearchBar';
import Heder from '../../komponente/Heder';
import Kategorije from './Kategorije';
import Aktivizam from './Aktivizam';
import Footer from '../../komponente/Footer'
import InteresovanjaZuto from '../../komponente/DogadjajiInteresovanja';
import './Aktivizam.css'
import KarticaSaDogadjajem from './KarticaSaDogadjajem';
import './PocetnaStrana.css';
import { useNavigate } from "react-router-dom";

function PocetnaStrana() {
  const navigate = useNavigate();

  useEffect(() => {
    if(localStorage.getItem("ulogovan") === "true")
      {
         navigate("/pocetna");
      }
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
      <Heder />
      <div className="pocetna-container">
        <Kategorije/>
        <Aktivizam/>
        <InteresovanjaZuto/>
      </div>
      <Footer></Footer>
    </div>
  );
}

export default PocetnaStrana;