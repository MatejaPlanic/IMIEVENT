import { useEffect, useState } from 'react';
import HederLogovan from '../../komponente/HederLogovan';
import KupljenaKarta from '../../komponente/KupljenaKarta';
import "./Karte.css";

function Karte() {

const [sveKarte,setSveKarte] = useState([]);

useEffect(()=>{
const token = sessionStorage.getItem("token");
fetch(`http://localhost:5167/api/VratiKarte/Kupljene`,{
  headers: {
        Authorization: `Bearer ${token}`,
      },
    }).then((res) => res.json())
      .then((data) => {
        console.log(data);
        setSveKarte(
          data
        );
        

      }).catch((err) => {
        console.error("Greška prilikom dohvatanja karta:", err);
      });
}

,[]);
  return (

    <div>
      {console.log(sveKarte)}
      <HederLogovan></HederLogovan>
        <h1 className="naslov-karte">Vaše karte</h1>
        <div className="karte">
         { [...sveKarte].reverse().map((karta,i) =>(
          <KupljenaKarta
            key={i}
            nazivDogadjaja={karta.nazivDogadjaja}
            brojNarudzbenice={karta.id}
            imeKupca={karta.username}
            lokacija={karta.lokacijaDogadjaja}
            datum={karta.datumOdrzavanja}

           slika={
  karta.slikaDogadjaja && karta.slikaDogadjaja !== ""
    ? `data:image/jpeg;base64,${karta.slikaDogadjaja}`
    : ""
}
          />
        ))}
          
        </div>
        

    </div>
    
  );
}

export default Karte;