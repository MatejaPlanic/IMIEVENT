import React, { useEffect, useState } from "react";
import HederLogovan from "../../komponente/HederLogovan";
import Footer from "../../komponente/Footer";
import { FiPlus } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { useDogadjaj } from "./DogadjajContext";
import "./KreirajDogadjajResursi.css";
import UslugaKartica from "../../komponente/UslugaKartica";
export default function KreirajDogadjajResursi() {
  const [dostupneUsluge, setDostupneUsluge] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalResurs, setModalResurs] = useState(null);
  const navigate = useNavigate();
  const [lokacijaFilter,setLokacijaFilter] = useState();
  const [pretragaFilter,setPretragaFilter] = useState();
  const [kategorijeFilter,setKategorijeFilter] = useState('');
  const [usluga, setUsluga] = useState();
  const [korisnik, setKorisnik] = useState();
  const [recenice, setRecenice] = useState([]);
  function izvuciTriRecenice(tekst) {
    if (typeof tekst !== "string") return [];
    return tekst
      .split(".")
      .map((r) => r.trim())
      .filter((r) => r.length)
      .slice(0, 3);
  }
  const [strana,setStrana] = useState(1);
    useEffect(() => {
      setStrana(1);
    }, [pretragaFilter,kategorijeFilter,lokacijaFilter]);
  const velicinaStrane = 8;
  const [imaJos, setImaJos] = useState(false);
  const { dogadjaj, updateUsluge } = useDogadjaj();
  const gradovi = [
  "Beograd", "Novi Sad", "Niš", "Kragujevac", "Subotica", "Zrenjanin",
  "Pančevo", "Čačak", "Novi Pazar", "Kraljevo", "Smederevo", "Leskovac",
  "Užice", "Valjevo", "Vranje", "Šabac", "Požarevac", "Sombor",
  "Pirot", "Zaječar", "Drugo"];
  const sveKategorije = [
    "Fotografisanje",
    "Dizajn",
    "Umetničke ",
    "Šminkanje",
    "Frizura",
    "Programiranje",
    "Konsalting",
    "Pisanje",
    "Prevod",
    "Pravno savetovanje",
    "Edukacija i časovi",
    "Čišćenje",
    "Popravke",
    "Selidbe",
    "Vrtlarstvo",
    "Dekoracije",
    "Ketering",
    "DJ",
    "Bend",
    "Iznajmljivanje prostora",
    "Negovatelji",
    "Šetanje pasa",
    "Čuvanje dece",
    "Masaža",
    "Relaksacija",
    "Drugo"
  ];
  const fetchFiltered = async () => {
  setImaJos(false);
  try{
      const res = await fetch("http://localhost:5167/api/VratiParcijalnoUsluge",{
        method:"POST",
        headers: {"Content-Type":"application/json"},
        body: JSON.stringify({
          naziv:pretragaFilter,
          lokacija:lokacijaFilter,
          opis:"",
          kategorija:kategorijeFilter,
          strana:strana,
          velicinastrane:velicinaStrane
        })
      });
  
      const data=await res.json();
      setDostupneUsluge(data.usluge);
      setImaJos(data.hasNextPage)
  }
  catch(err){
  
  }
  };

  
useEffect(() => {
      const UzmiUsluguIKorisnika = async () => {
        try {
          const resUsluga = await fetch(`http://localhost:5167/api/VratiUslugu?id=${modalResurs.id}`);
          const dataUsluga = await resUsluga.json();
          setUsluga(dataUsluga);
  
          const resKorisnik = await fetch(`http://localhost:5167/api/VratiKorisnikaUsluga?idKorisnika=${dataUsluga.korisnikId}`);
          const dataKorisnik = await resKorisnik.json();
          setKorisnik(dataKorisnik);
  
          const opis = dataKorisnik.omeni || "";
          setRecenice(izvuciTriRecenice(opis));
        } catch (err) {
          console.error("Greška prilikom fetchovanja:", err);
        }
      };
  
      UzmiUsluguIKorisnika();
  }, [modalResurs]);

  
  
  useEffect(()=>{
  fetchFiltered();
  },[pretragaFilter,kategorijeFilter,lokacijaFilter,strana]);
   
    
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
                <div className="filteriUslugaIzbor">
                <input type="text"
                 placeholder="Uneti Naziv Usluge"
                 onChange={(e)=>setPretragaFilter(e.target.value)}
                />
                <select
                  name="lokacija"
                  value={lokacijaFilter || ""}
                  onChange={(e) => setLokacijaFilter(e.target.value)}
                  required
                >
                  <option value="">Izaberite lokaciju</option>
                  {gradovi.map((grad) => (
                  <option value={grad} key={grad}>{grad}</option>
                   ))}
                </select>
                <select value={kategorijeFilter} onChange={(e) => setKategorijeFilter(e.target.value)}>
                 <option value="">Sve</option>
                 {sveKategorije.map((kat, i) => <option key={i} value={kat}>{kat}</option>)}
                </select>
                </div>
                <div className="modal-resurs-lista">
                  {dostupneUsluge
                    .map(resurs => {
                     return(
                      <div className="karticaklik" onClick={()=>{setModalResurs(resurs)}}>
          <UslugaKartica key={resurs.id} usluga={resurs} izgled={"Izbor"} DodajResurs={true}/>
                      </div>
                  );
                  })}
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
  <h2 className="modal-naslov">Izaberi paket</h2>

  <div className="modal-usluga-header">
    <div className="modal-resurs-slika-velika-wrap">
      {usluga?.slike?.length > 0 ? (
        <img
          src={`data:image/jpeg;base64,${usluga.slike[0]}`}
          alt={usluga.naziv}
          className="modal-resurs-slika-velika"
        />
      ) : (
        <div className="modal-resurs-slika-placeholder" />
      )}
    </div>

    <div className="modal-usluga-info">
      <h3>{usluga?.naziv}</h3>
      <p className="modal-usluga-opis">{usluga?.opis}</p>
    </div>
  </div>

  <div className="modal-resurs-lista-paketa">
    {usluga?.nizCena?.map((paket, idx) => (
      <div
        key={`${usluga.id}-${idx}`}
        className="paket-kartica"
        onClick={() => handleAddResurs(usluga, paket)}
      >
        <div className="paket-levo">
          <b>{paket.nazivUsluge}</b>
          <div className="paket-nacin">{paket.nacinNaplacivanja}</div>
        </div>
        <div className="paket-desno">{paket.cenaUsluge} RSD</div>
      </div>
    ))}
  </div>

    <button
    className="modal-zatvori-btn"
    onClick={() => {
      setModalResurs(null);
      setUsluga(null);
    }}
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
