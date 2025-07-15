import React from "react";
import Strelica from "./strelica.png";
import HederLogovan from "../../komponente/HederLogovan";
import Footer from "../../komponente/Footer";
import KupljenaKarta from "../../komponente/KupljenaKarta";
import "./Novcanik.css"
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import DodajNovac from "./DodajNovac";



function Novcanik(){

    const navigate = useNavigate();
    const [popupOpen, setPopupOpen] = useState(false);
    const transakcije = [
  {
    IdTransakcije:"12131",
    naziv: "Uplata članarine",
    uplata: "1500",
    isplata:"0",
    datum: "2025-07-10T14:30:00"
  },
  {
    IdTransakcije:"12131",
    naziv: "Isplata nagrade",
    uplata:"0",
    isplata: "3000",
    datum: "2025-07-08T09:15:00"
  }
];
function KorisnikInfo() {
  const [korisnik, setKorisnik] = useState(null);
  const [greska, setGreska] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token"); // Ili sessionStorage ako tako čuvaš

    axios.get("http://localhost:5000/api/KorisnikParcijalniInfoKontroler", {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
    .then(response => {
      setKorisnik(response.data);
    })
    .catch(error => {
      console.error("Greška pri dohvaćanju korisnika:", error);
      setGreska("Neuspešan zahtev.");
    });
  }, []);}
  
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
            <button onClick={() => setPopupOpen(true)}> + Dodaj novac na račun </button>
            {popupOpen && (
  <DodajNovac
    onClose={() => setPopupOpen(false)}
    onSubmit={() => {
      alert("Novac dodat!"); // zameni pravim handlerom
      setPopupOpen(false);
    }}
  />
)}
        </div>
        <span className="SveTransakcije"><h2>Sve Transakcije</h2>
            </span>
           <div className="TabelaTransakcija">
  <table className="custom-table">
    <thead>
      <tr>
        <th>Naziv transakcije</th>
        <th>Isplata</th>
        <th>Uplata</th>
        <th>Datum</th>
      </tr>
    </thead>
    <tbody>
      {transakcije.map((transakcija, index) => (
        <tr key={index}>
          <td>{transakcija.naziv}</td>
          <td>{transakcija.isplata !== "0" ? `${transakcija.isplata} RSD` : "-"}</td>
          <td>{transakcija.uplata !== "0" ? `${transakcija.uplata} RSD` : "-"}</td>
          <td>{new Date(transakcija.datum).toLocaleDateString()}</td>
        </tr>
      ))}
    </tbody>
  </table>
</div>
        <Footer></Footer>
    </div>
    
    
</>
)
}



export default Novcanik;