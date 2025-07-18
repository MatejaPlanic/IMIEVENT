import React, { useEffect, useState } from "react";
import HederLogovan from "../../komponente/HederLogovan";
import Footer from "../../komponente/Footer";
import { FiPlus } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { useDogadjaj } from "./DogadjajContext";
import "./KreirajDogadjajResursi.css";

export default function KreirajDogadjajResursi() {
  const [dostupneUsluge, setDostupneUsluge] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalResurs, setModalResurs] = useState(null);
  const navigate = useNavigate();
  const { dogadjaj, updateUsluge } = useDogadjaj();

  useEffect(() => {
  const fetchUsluge = async () => {
    try {
      const response = await fetch("http://localhost:5167/api/VratiUsluguZaPrikaz");
      if (!response.ok) throw new Error("Greška prilikom dohvatanja usluga");
      const data = await response.json();
      setDostupneUsluge(data || []);
    } catch (error) {
      console.error("Neuspešan fetch usluga:", error);
      setDostupneUsluge([]);
    }
  };

  fetchUsluge();
}, []);

  function handleAddResurs(resurs, paket) {

    const base64slike = resurs.slike && resurs.slike.length > 0 ? resurs.slike : null;
    const noviNiz = [
      ...(dogadjaj.Usluge || []),
      {
        id: resurs.id,
        naziv: resurs.naziv,
        lokacija: resurs.lokacija,
        slike: base64slike,
        opis: resurs.opis || "",
        izabraniPaket: paket,
      }
    ];
    updateUsluge(noviNiz);
    setModalOpen(false);
    setModalResurs(null);
  }

  function handleRemoveResurs(resursId, nazivUsluge) {
    const noviNiz = (dogadjaj.Usluge || []).filter(
      r => !(r.id === resursId && r.izabraniPaket && r.izabraniPaket.nazivUsluge === nazivUsluge)
    );
    updateUsluge(noviNiz);
  }

  const ukupno = (dogadjaj.Usluge || []).reduce(
    (s, r) => s + (r.izabraniPaket && r.izabraniPaket.cenaUsluge ? r.izabraniPaket.cenaUsluge : 0),
    0
  );

  return (
    <div className="app-root">
      <div className="kreirajdogadjaj-page">
        <HederLogovan />
        <div className="kreirajdogadjaj-bg">
          <div className="kreirajdogadjaj-content">
            <div className="kreirajdogadjaj-title-row">
              <button className="kreirajdogadjaj-back" onClick={() => navigate(-1)}>&larr;</button>
              <h1 className="kreirajdogadjaj-title">Kreiraj svoj događaj</h1>
            </div>
            <div className="kreirajdogadjaj-progressbar">
              <div className="progress-item">
                <div className="progress-circle">1</div>
                <span className="progress-label">Opis</span>
              </div>
              <div className="progress-line"></div>
              <div className="progress-item active">
                <div className="progress-circle">2</div>
                <span className="progress-label">Resursi</span>
              </div>
              <div className="progress-line"></div>
              <div className="progress-item">
                <div className="progress-circle">3</div>
                <span className="progress-label">Karte</span>
              </div>
              <div className="progress-line"></div>
              <div className="progress-item">
                <div className="progress-circle">4</div>
                <span className="progress-label">Mediji</span>
              </div>
            </div>

            <div className="resursi-odabir-wrap">
              <div className="resurs-kartica dodaj" onClick={() => setModalOpen(true)}>
                <div className="resurs-dodaj-ikonica">
                  <FiPlus size={34} />
                </div>
                <div className="resurs-dodaj-tekst">Dodaj resurs</div>
              </div>

              <div className="izabrani-resursi-lista">
                {(dogadjaj.Usluge || []).length === 0 && (
                  <div className="prazno-resursi">Niste izabrali resurse.</div>
                )}
                {(dogadjaj.Usluge || []).map((r, idx) => (
                  <div
                    key={r.id + "-" + (r.izabraniPaket?.nazivUsluge || idx)}
                    className="resurs-kartica small"
                  >
                    {r.slike ? (
                      <img
                        src={`data:image/jpeg;base64,${r.slike[0]}`}
                        alt={r.naziv}
                        className="resurs-slika"
                      />
                    ) : (
                      <div className="resurs-slika-placeholder" />
                    )}
                    <div className="resurs-info">
                      <span className="resurs-naziv">{r.naziv}</span>
                      <span className="resurs-paket">{r.izabraniPaket?.nazivUsluge}</span>
                      <span className="resurs-nacin">{r.izabraniPaket?.nacinNaplacivanja}</span>
                      <span className="resurs-cena">
                        {r.izabraniPaket?.cenaUsluge != null
                          ? `${r.izabraniPaket.cenaUsluge} RSD`
                          : ""}
                      </span>
                    </div>
                    <button
                      className="ukloni-btn"
                      onClick={() => handleRemoveResurs(r.id, r.izabraniPaket?.nazivUsluge)}
                    >
                      x
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="form-btn-row space-between">
              <div className="ukupno-label">
                <b>Ukupno:</b> {ukupno} RSD
              </div>
              <button
                type="button"
                className="submit-btn big"
                onClick={() => navigate("/kreiraj-dogadjaj-karte")}
              >
                Sačuvaj i nastavi
              </button>
            </div>
          </div>
        </div>
        <Footer />
      </div>

      {modalOpen && (
        <div className="modal-bg" onClick={() => { setModalOpen(false); setModalResurs(null); }}>
          <div className="modal-resurs" onClick={e => e.stopPropagation()}>
            {!modalResurs ? (
              <>
                <h2>Izaberi resurs</h2>
                <div className="modal-resurs-lista">
                  {dostupneUsluge
                    .filter(
                      res =>
                        !(dogadjaj.Usluge || []).some(
                          iz =>
                            iz.id === res.id &&
                            iz.izabraniPaket &&
                            res.nizCena &&
                            res.nizCena.some(
                              c => c.nazivUsluge === iz.izabraniPaket.nazivUsluge
                            )
                        )
                    )
                    .map(resurs => (
                      <div
                        key={resurs.id}
                        className="modal-resurs-item"
                        onClick={() => setModalResurs(resurs)}
                      >
                        {resurs.slike && resurs.slike.length > 0 ? (
                          <img
                            src={`data:image/jpeg;base64,${resurs.slike[0]}`}
                            alt={resurs.naziv}
                            className="modal-resurs-slika"
                          />
                        ) : (
                          <div className="modal-resurs-slika-placeholder" />
                        )}
                        <span>{resurs.naziv}</span>
                      </div>
                    ))}
                  {dostupneUsluge.length === 0 && (
                    <div className="modal-resurs-item prazno">Nema resursa za izbor.</div>
                  )}
                </div>
                <button
                  className="modal-zatvori-btn"
                  onClick={() => {
                    setModalOpen(false);
                    setModalResurs(null);
                  }}
                >
                  Zatvori
                </button>
              </>
            ) : (
              <>
                <h2>Izaberi paket</h2>
                <div className="modal-resurs-slika-velika-wrap">
                  {modalResurs.slike && modalResurs.slike.length > 0 ? (
                    <img
                      src={`data:image/jpeg;base64,${modalResurs.slike[0]}`}
                      alt={modalResurs.naziv}
                      className="modal-resurs-slika-velika"
                    />
                  ) : (
                    <div className="modal-resurs-slika-placeholder" />
                  )}
                </div>
                <div className="modal-resurs-lista">
                  {modalResurs.nizCena && modalResurs.nizCena.length > 0 ? (
                    modalResurs.nizCena.map((paket, idx) => (
                      <div
                        key={modalResurs.id + "-" + idx}
                        className="modal-resurs-item"
                        onClick={() => handleAddResurs(modalResurs, paket)}
                      >
                        <div>
                          <b>{paket.nazivUsluge}</b>
                          <div className="paket-nacin">{paket.nacinNaplacivanja}</div>
                        </div>
                        <span>{paket.cenaUsluge} RSD</span>
                      </div>
                    ))
                  ) : (
                    <div className="modal-resurs-item prazno">Nema paketa za ovaj resurs.</div>
                  )}
                </div>
                <button
                  className="modal-zatvori-btn"
                  onClick={() => setModalResurs(null)}
                >
                  Nazad
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
