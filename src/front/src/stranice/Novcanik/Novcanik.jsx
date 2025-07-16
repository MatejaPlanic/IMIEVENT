import React, { useEffect, useState } from "react";
import Strelica from "./strelica.png";
import HederLogovan from "../../komponente/HederLogovan";
import Footer from "../../komponente/Footer";
import "./Novcanik.css";
import { useNavigate } from "react-router-dom";
import DodajNovac from "./DodajNovac";

function Novcanik() {
  const navigate = useNavigate();
  const [popupOpen, setPopupOpen] = useState(false);
  const [korisnik, setKorisnik] = useState(
    {
      id:'',
      username:'',
      email:'',
      slika:null
    })
  const [transakcije, setTransakcije] = useState([]);
  const [ukupnoStanje, setUkupnoStanje] = useState(0);

 useEffect(() => {
  const token = sessionStorage.getItem("token");

  fetch("http://localhost:5167/api/DajKorisnikaParcijalno", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
    .then((res) => res.json())
    .then((data) => {
      console.log("Dohvaćen korisnik:", data);
      setKorisnik({
        id: data.id,
        username: data.username,
        email: data.email,
        slika: data.slika
      });
    })
    .catch((err) => {
      console.error("Greška prilikom dohvatanja korisnika:", err);
    });
}, []);


  function posaljiTransakciju(iznos) {
    const token = localStorage.getItem("token");

    const transakcija = {
      naziv: "Uplata na račun",
      iznos: iznos,
      datum: new Date().toISOString(),
    };

    if (!korisnik?.id) {
      console.log(korisnik);
      alert("Korisnik nije učitan.");
      return;
    }

    fetch(`http://localhost:5000/api/DodajTransakciju?idKorisnik=${korisnik.id}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    body: JSON.stringify(transakcija), 
    })
      .then((res) => {
        if (!res.ok) throw new Error("Greška u dodavanju transakcije.");
        return res.text();
      })
      .then((msg) => {
        alert(msg || "Uspešno dodata transakcija.");
        setPopupOpen(false);

        // Dodaj lokalno
        setTransakcije((prev) => [...prev, transakcija]);
        setUkupnoStanje((prev) => prev + iznos);
      })
      .catch((err) => {
        console.log(transakcija);
        console.error(err);
        alert("Greška prilikom slanja transakcije.");
      });
  }

  return (
    <>
      <HederLogovan />
      <div className="Novcanik">
        <div id="profil-gore">
          <img
            src={Strelica}
            id="strelica-profil"
            onClick={() => navigate(-1)}
            alt="nazad"
          />
          <div id="tekst-profil">
            <p id="tekst-naslov-profil">Novčanik</p>
            <p id="tekst-opis-profil">
              Pogledajte sve transakcije koje ste obavili u zadnjih mesec dana kao i ukupno stanje na računu
            </p>
          </div>
        </div>

        <div className="Stanje">
          <span className="Ukupno">
            <h2>{ukupnoStanje.toFixed(2)} RSD</h2>
            <p>Ukupno stanje na računu</p>
          </span>
          <button onClick={() => setPopupOpen(true)}> + Dodaj novac na račun </button>

          {popupOpen && (
            <DodajNovac
              onClose={() => setPopupOpen(false)}
              onSubmit={posaljiTransakciju}
            />
          )}
        </div>

        <span className="SveTransakcije">
          <h2>Sve Transakcije</h2>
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
                  <td>{transakcija.iznos < 0 ? `${-transakcija.iznos} RSD` : "-"}</td>
                  <td>{transakcija.iznos > 0 ? `${transakcija.iznos} RSD` : "-"}</td>
                  <td>{new Date(transakcija.datum).toLocaleDateString("sr-RS")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <Footer />
      </div>
    </>
  );
}
export default Novcanik;
