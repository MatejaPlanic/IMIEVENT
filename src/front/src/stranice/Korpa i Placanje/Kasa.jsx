import React, { useEffect } from 'react';
import HederLogovan from "../../komponente/HederLogovan";
import Footer from "../../komponente/Footer";
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import './Kasa.css';


export default function Korpa() {
  const [karte,setKarte] = useState([]);

const [stanje,setStanje] = useState(0);
const [ukupno,setUkupno] = useState(0);
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch("http://localhost:5167/api/VratiKarte/Kasa", {
          headers: {
            Authorization: `Bearer ${sessionStorage.getItem("token")}`
          }
        });

        if (!res.ok) throw new Error("Greška pri fetch-u filtriranih događaja");

        const data = await res.json();

        const konvertovaneKarte = data.map(karta => {
          const base64String = karta.slika
            ? `data:image/jpeg;base64,${karta.slika}`
            : null;

          return { ...karta, slikaBase64: base64String };
        });

        setKarte(konvertovaneKarte);
      } catch (err) {
        console.error("Greška:", err);
      }
    };

    fetchData();
  }, []);

    const azurirajKolicinu = async (id, novaKolicina) => {
    try {
      const res = await fetch("http://localhost:5167/api/IzbaciIzKase", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${sessionStorage.getItem("token")}`
        },
        body: JSON.stringify({
          idkarta: id,
          kolicina: novaKolicina
        })
      });

      if (!res.ok) {
        throw new Error("Greška pri ažuriranju količine.");
      }
    } catch (err) {
      console.error("Greška:", err);
    }
  };

  useEffect(() => {
    const u = karte.reduce((suma, karta) => suma + karta.karta.cena * karta.kolicina, 0);
    setUkupno(u);
  }, [karte]);
  const navigate = useNavigate();
  
  const povecaj = async (id) => {
  setKarte(prev => {
    const novaLista = prev
      .map(karta => {
        if (karta.id === id) {
          const novaKolicina = karta.kolicina + 1;

          
          if (novaKolicina > 5) {
            azurirajKolicinu(id, 5); 
            return { ...karta, kolicina: 5 }; 
          } else {
            azurirajKolicinu(id, novaKolicina);
            return { ...karta, kolicina: novaKolicina };
          }
        }
        return karta;
      })
      .filter(karta => karta !== null); 

    return novaLista;
  });
};
  const [greska, setGreska] = useState("");
  const smanji = async (id) => {
  setKarte(prev => {
    const novaLista = prev
      .map(karta => {
        if (karta.id === id) {
          const novaKolicina = karta.kolicina - 1;

          
          if (novaKolicina <= 0) {
            azurirajKolicinu(id, 0); 
            return null; 
          } else {
            azurirajKolicinu(id, novaKolicina);
            return { ...karta, kolicina: novaKolicina };
          }
        }
        return karta;
      })
      .filter(karta => karta !== null); 
    setGreska("");
    return novaLista;
  });
};

 
  const plati = async (ukupnoPare) => {
    if (karte.length === 0) {
      setGreska("Nemate nijednu kartu u korpi.");
      return;
    }
    try {
      console.log(ukupnoPare)
      const res = await fetch("http://localhost:5167/api/KupiKarte", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${sessionStorage.getItem("token")}`
        },
        body: JSON.stringify(ukupnoPare) 
      });

      if (!res.ok) {
        setGreska("Nemate dovoljno novca!!!");
        return;
      }

      const odgovor = await res.text(); 
      console.log("Plaćanje uspešno:", odgovor);

      
      setKarte([]);
      setUkupno(0);

     

    } catch (error) {
      console.error("Greška prilikom plaćanja:", error);
      alert("Došlo je do greške prilikom plaćanja.");
    }
  };
  
  return (
    <div className='app-root'>
        <HederLogovan/>
    <div className='sadrzaj'>
    <div className="korpa-container">
        <h2 className="korpa-naslov">
            <span className="korpa-strelica" onClick={() => window.history.back()}>&larr;</span> Vaša Korpa:
        </h2>
      
      <div className="karte-lista">
        <table className='tabelaKasa'>
            <thead>
              <tr className='glava'>
              <th>Naziv</th>
              <th>cena</th>
              <th>Kolicina</th>
              <th>Ukupno</th>
              </tr>
            </thead>
            {karte.map((karta) => (
              <tbody key={karta.id}>
                <tr>
                <td>
                  <div className='Artikal'>
                  
                  <img src={karta.slikaBase64} id='slikaKasa' alt="aaa" />
                  <div className='tekst'>
                  <h3>{karta.nazivDogadjaja}</h3>
                  <p>{karta.karta.naziv}</p>
                  </div>
                  </div>
                </td>
                <td>{karta.karta.cena}</td>
                <td><div className="brojac-container">
     <div key={karta.id} className="kartaa-red">
         
          <div className="brojac-container">
            <button onClick={() => smanji(karta.id)} className="brojac-btn" id='manje'>−</button>
            <span className="brojac-broj">{karta.kolicina}</span>
            <button onClick={() => povecaj(karta.id)} className="brojac-btn" id='povecaj'>＋</button>
          </div>
        </div>
    </div></td>
                <td>{karta.kolicina*karta.karta.cena} RSD</td>
                </tr>
              </tbody>
          ))}
          </table>
        
      </div>

      <div className="ukupno-sekcija">
        <span>Ukupno za plaćanje:</span>
        <strong>{ukupno} din.</strong>
      </div>

      <button className="plati-dugme" onClick={() => plati(ukupno)}>Plati</button>
      {greska && <div className="greska-poruka">{greska}</div>}
    </div>
    </div>
    <Footer/>
    </div>
  );
}
