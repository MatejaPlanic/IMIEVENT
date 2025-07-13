import React from "react";
import Strelica from "./strelica.png";
import HederLogovan from "../../komponente/HederLogovan";
import Footer from "../../komponente/Footer";
import KupljenaKarta from "../../komponente/KupljenaKarta";
import "./Novcanik.css"
import { useNavigate } from "react-router-dom";




function Novcanik(){

    const navigate = useNavigate();
    const transakcije = [
  {
    naziv: "Uplata članarine",
    tip: "uplata",
    cena: 1500,
    datum: "2025-07-10T14:30:00"
  },
  {
    naziv: "Isplata nagrade",
    tip: "isplata",
    cena: 3000,
    datum: "2025-07-08T09:15:00"
  }
];
return(
<>
    <HederLogovan></HederLogovan>
    <div className="Novcanik">
        
                    <div id="profil-gore">
                        <img src={Strelica} id="strelica-profil" onClick={()=>navigate(-1)}/>
                        <div id="tekst-profil">
                            <p id="tekst-naslov-profil">Novcanik</p>
                            <p id="tekst-opis-profil">Pogledajte sve transakcije koje ste obavili u zadnjih mesec dana kao i ukupno stanje na racunu</p>
                        </div>
                    </div> 
        <div className="Stanje">
            <span className="Ukupno">
            <h2>3000 RSD</h2>
            <p>Ukupno stanje na racunu</p>
            </span>
            <button> + Dodaj novac na racun </button>
        </div>
        <span className="SveTransakcije"><h2>Sve Transakcije</h2>
            </span>
    </div>
    
    
</>
)
}



export default Novcanik;