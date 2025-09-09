import React, { useEffect, useState } from "react";
import Strelica from "./strelica.png";
import HederLogovan from "../../komponente/HederLogovan";
import Footer from "../../komponente/Footer";
import "./Novcanik.css";
import { useNavigate } from "react-router-dom";
import DodajNovac from "./DodajNovac";
import config from "../../config";
function Novcanik() {
  const navigate = useNavigate();
  const [popupOpen, setPopupOpen] = useState(false);
  const [porukaModal, setPorukaModal] = useState(null); // { title, text }
  const [korisnik, setKorisnik] = useState({
    id: "",
    username: "",
    email: "",
    slika: null,
  });
  const [transakcije, setTransakcije] = useState([]);
  const [ukupnoStanje, setUkupnoStanje] = useState(0);

  useEffect(() => {
    const token = localStorage.getItem("token");
    fetch(`${config.baseURL}/api/DajKorisnikaParcijalno`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => res.json())
      .then((data) => {
        setKorisnik({
          id: data.id,
          username: data.username,
          email: data.email,
          slika: data.slika,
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
  setPorukaModal({ title: "Greška", text: "Korisnik nije učitan." });
      return;
    }
    fetch(`${config.baseURL}/api/DodajTransakciju?korisnikId=${korisnik.id}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(transakcija),
    })
      .then((res) => {
        if (!res.ok) {
          return res.text().then((text) => {
            throw new Error(
              `Greška u dodavanju transakcije: ${res.status} ${text}`
            );
          });
        }
        return res.text();
      })
      .then(() => {
        setPopupOpen(false);
        setTransakcije((prev) => [...prev, transakcija]);
        setUkupnoStanje((prev) => prev + iznos);
      })
      .catch((err) => {
        console.error(err);
  setPorukaModal({ title: "Greška", text: "Greška prilikom slanja transakcije." });
      });
  }

  useEffect(() => {
    if (!korisnik.id) return;
    const token = localStorage.getItem("token");
    fetch(
      `${config.baseURL}/api/PosaljiSveTransakcije?IdKorisnika=${korisnik.id}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    )
      .then((res) => res.json())
      .then((data) => {
        setTransakcije(data);
        const ukupno = data.reduce((acc, t) => acc + t.iznos, 0);
        setUkupnoStanje(ukupno);
      })
      .catch((err) => {
        console.error("Greška prilikom dohvatanja transakcija:", err);
      });
  }, [korisnik.id]);

  return (
    <div className="app-root">
      <HederLogovan />
      <div className="sadrzaj">
        <div className="Novcanik">
          <div className="profil-header-row">
            <img
              src={Strelica}
              className="profil-back-arrow"
              onClick={() => navigate(-1)}
              alt="nazad"
            />
            <div>
              <h2 className="profil-title">Novčanik</h2>
              <p className="profil-desc">
                Pregledajte stanje vašeg računa i istoriju transakcija.
              </p>
            </div>
          </div>

          <div className="tekstistanje">
            <div className="SveTransakcije">
              <h2>Sve Transakcije</h2>
            </div>
            <div className="Stanje">
              <span className="Ukupno">
                <h2>{ukupnoStanje.toFixed(2)} RSD</h2>
                <p>Ukupno stanje na računu</p>
              </span>
              <button className="dugme" onClick={() => setPopupOpen(true)}>
                + Dodaj novac na račun
              </button>
              {popupOpen && (
                <DodajNovac
                  onClose={() => setPopupOpen(false)}
                  onSubmit={posaljiTransakciju}
                />
              )}
            </div>
          </div>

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
                {[...transakcije].reverse().map((transakcija, index) => (
                  <tr key={index}>
                    <td>{transakcija.naziv}</td>
                    <td>
                      {transakcija.iznos < 0
                        ? `${-transakcija.iznos} RSD`
                        : "-"}
                    </td>
                    <td>
                      {transakcija.iznos > 0 ? `${transakcija.iznos} RSD` : "-"}
                    </td>
                    <td>
                      {new Date(transakcija.datum).toLocaleDateString("sr-RS")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      <Footer />
      {porukaModal && (
        <div className="kupovina-overlay" onClick={() => setPorukaModal(null)}>
          <div className="kupovina-modal" onClick={(e) => e.stopPropagation()}>
            <div className="kupovina-header">
              <div className="kupovina-icon" style={{ background: '#d73a49' }}>❗</div>
              <div>
                <h3 className="kupovina-title">{porukaModal.title || 'Obaveštenje'}</h3>
                <p className="kupovina-subtitle">{porukaModal.text}</p>
              </div>
            </div>
            <div className="kupovina-footer">
              <button className="btn btn-primary" onClick={() => setPorukaModal(null)}>Zatvori</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Novcanik;
