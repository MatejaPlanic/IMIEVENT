import { useEffect, useState } from 'react';
import HederLogovan from '../../komponente/HederLogovan';
import KupljenaKarta from '../../komponente/KupljenaKarta';
import Footer from '../../komponente/Footer';
import "./Karte.css";
import config from '../../config';

function Karte() {

const [sveKarte,setSveKarte] = useState([]);
function formatDatumDMY(dt) {
  if (!dt) return "";
  const d = new Date(dt);
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}
useEffect(()=>{
const token = localStorage.getItem("token");
fetch(`${config.baseURL}/api/VratiKarte/Kupljene`,{
  headers: {
        Authorization: `Bearer ${token}`,
      },
    }).then((res) => res.json())
      .then((data) => {

        setSveKarte(
          data
        );
        

      }).catch((err) => {
        console.error("Greška prilikom dohvatanja karta:", err);
      });
}

,[]);
  return (

    <div className="app-root">
      <HederLogovan></HederLogovan>
      <div className='sadrzaj'>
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
            sesije={karta.sesije?.map(s => ({
              ...s,
              datumPocetka: formatDatumDMY(s.datumPocetka),
              datumKraja: formatDatumDMY(s.datumKraja),
            }))}
            qrCode={karta.qrCode
            }
          />
        ))}
          
        </div>
        
      </div>
      <Footer />
    </div>
    
  );
}

export default Karte;