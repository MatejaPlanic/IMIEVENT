import { useEffect, useState } from 'react';
import HederLogovan from '../../komponente/HederLogovan';
import KupljenaKarta from '../../komponente/KupljenaKarta';
import "./Karte.css";
import config from '../../config';

function Karte() {

const [sveKarte,setSveKarte] = useState([]);

useEffect(()=>{
const token = sessionStorage.getItem("token");
fetch(`${config.baseURL}/api/VratiKarte/Kupljene`,{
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
            id={karta.id}
            idDogadjaja={karta.idDogadjaja}
            lokacijaDogadjaja={karta.lokacijaDogadjaja}
            nazivKarte={karta.nazivKarte}
            narudzbenica={karta.narudzbenica}
            SlikaDogadjaja={karta.slikaDogadjaja && karta.slikaDogadjaja !== ""
    ? `data:image/jpeg;base64,${karta.slikaDogadjaja}`
    : ""}
            nazivDogadjaja={karta.nazivDogadjaja}
            sesije={karta.sesije}
            qrCode={karta.qrCode
            }
          />
        ))}
          
        </div>
        

    </div>
    
  );
}

export default Karte;