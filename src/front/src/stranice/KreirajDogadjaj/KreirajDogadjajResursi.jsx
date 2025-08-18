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
  const [izabraniPaket, setIzabraniPaketi] = useState([]);
  const [lokalniResursi,setLokalniResursi] = useState([]);
  const [nazivUsluge, setNazivUsluge] = useState("");
const [opisUsluge, setOpisUsluge] = useState("");
const [kolicinaUsluge, setKolicinaUsluge] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [KreirajUsluguOpen, setKreirajUsluguOpen] = useState(false);
  const [modalResurs, setModalResurs] = useState(null);
  const navigate = useNavigate();
  const [lokacijaFilter,setLokacijaFilter] = useState();
  const [pretragaFilter,setPretragaFilter] = useState();
  const [kategorijeFilter,setKategorijeFilter] = useState('');
  const [usluga, setUsluga] = useState();
  const [paketi,setPaketi] =useState();
  const [korisnik, setKorisnik] = useState();
  const [recenice, setRecenice] = useState([]);
  const [prikaziDodatuUslugu, setPrikaziDodatuUslugu] = useState(false); 
  const [uslugaZaPrikaz,setUslugaZaPrikaz] = useState();
  function izvuciTriRecenice(tekst) {
    if (typeof tekst !== "string") return [];
    return tekst
      .split(".")
      .map((r) => r.trim())
      .filter((r) => r?.length)
      .slice(0, 3);
  }
  const [strana,setStrana] = useState(1);
    useEffect(() => {
      setStrana(1);
    }, [pretragaFilter,kategorijeFilter,lokacijaFilter]);
  const velicinaStrane = 8;
  const [imaJos, setImaJos] = useState(false);
  const { dogadjaj, updateUsluge,updateTvojeUsluge } = useDogadjaj();
  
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
  const [isChecked, setIsChecked] = useState(false);
  const handleCheckboxChange = () => {
    setIsChecked(!isChecked); 
  };
  function handleRemoveLokalnaUsluga(uslugaId) {
  const noviNiz = lokalniResursi.filter(u => u.id !== uslugaId);
  setLokalniResursi(noviNiz);
  updateTvojeUsluge(noviNiz);
}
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
   
    
  function handleAddPaket(resurs, paket) {
  setIzabraniPaketi(prev => {
    const postoji = prev.some(p => p.id === paket.id);

    if (postoji) {
      return prev.map(p => (p.id === paket.id ? paket : p));
    }

    return [...prev, paket];
  });
}

function handleRemovePaket(resursId, nazivUsluge) {
  setIzabraniPaketi(prev =>
    prev.filter(p => !(p.nazivUsluge === nazivUsluge))
  );

  const key = `${resursId}-${nazivUsluge}`;
  setCheckedMap(prev => {
    const updatedMap = { ...prev };
    delete updatedMap[key];
    return updatedMap;
  });
}


 function handleAddResurs(resurs, paketi) {
  const base64slike =
    resurs?.slike && resurs?.slike?.length > 0 ? resurs?.slike : null;

  const usluge = dogadjaj.Usluge || [];

  // Proveri da li usluga već postoji
  const postojiUsluga = usluge.find(u => u.id === resurs.id);

  let noviNiz;
  if (postojiUsluga) {
    // Ako postoji → zadrži sve isto osim paketa (overwrite)
    noviNiz = usluge.map(u =>
      u.id === resurs.id ? { ...u, izabraniPaket: paketi } : u
    );
  } else {
    // Ako ne postoji → napravi novu uslugu
    const novi = {
      id: resurs.id,
      naziv: resurs.naziv,
      lokacija: resurs.lokacija,
      slike: base64slike,
      opis: resurs.opis || "",
      izabraniPaket: paketi,
    };

    noviNiz = [...usluge, novi];
  }

  // ažuriraj usluge
  updateUsluge(noviNiz);

  // resetuj izabrane pakete i checkboxe
  setIzabraniPaketi([]);
  setCheckedMap({});
  setModalResurs(null);
  setUsluga(null);
}

function handleAddTvojaUsluga(usluga) {
  const noviNiz = [...(dogadjaj.TvojeUsluge || []), usluga];
  updateTvojeUsluge(noviNiz);
}


function handleRemoveResurs(resursId, nazivUsluge) {
  const noviNiz = (dogadjaj?.Usluge || []).filter(
    r => !(r.id === resursId && r.izabraniPaket && r.izabraniPaket.id === nazivUsluge)
  );
  updateUsluge(noviNiz);

  const key = `${resursId}-${nazivUsluge}`;
  setCheckedMap(prev => {
    const updatedMap = { ...prev };
    delete updatedMap[key]; // skloni checkbox stanje za ovu kombinaciju
    return updatedMap;
  });
}


  const ukupno = (dogadjaj.Usluge || []).reduce(
    (s, r) => s + (r.izabraniPaket && r.izabraniPaket.cenaUsluge ? r.izabraniPaket.cenaUsluge : 0),
    0
  );
const [checkedMap, setCheckedMap] = useState({}); 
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
              <h2>Dodajte vec napravljen resurs</h2>
              <div className="resurs-kartica dodaj" onClick={() => setModalOpen(true)}>
                <div className="resurs-dodaj-ikonica">
                  <FiPlus size={34} />
                </div>
                <div className="resurs-dodaj-tekst">Dodaj resurs</div>
              </div>

              <div className="izabrani-resursi-lista">
                {(dogadjaj.Usluge || [])?.length === 0 && (
                  <div className="prazno-resursi">Niste izabrali resurse.</div>
                )}
                {(dogadjaj.Usluge || []).map((r, idx) => (
                  <div
                    key={r.id + "-" + (r.izabraniPaket?.id || idx)}
                    className="resurs-kartica small"
                    onClick={
                      () => {setUslugaZaPrikaz(r)
                      setPrikaziDodatuUslugu(true)}
                    }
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
                      <span className="resurs-paket">Pogledajte dodate pakete</span>
                      <span className="resurs-cena">
                        {r.izabraniPaket?.cenaUsluge != null
                          ? `${r.izabraniPaket.cenaUsluge} RSD`
                          : ""}
                      </span>
                    </div>
                    <button
                      className="ukloni-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemoveResurs(r.id, r.izabraniPaket?.id)
                      }}
                    >
                      x
                    </button>
                  </div>
                ))}
              </div>
              <hr className="sekcija-linija" />
            </div>

              <div className="resursi-odabir-wrap">
                <h2>Dodajte vas resurs</h2>
              <div className="resurs-kartica dodaj" onClick={()=>setKreirajUsluguOpen(true)}>
                <div className="resurs-dodaj-ikonica">
                  <FiPlus size={34} />
                </div>
                <div className="resurs-dodaj-tekst">Dodaj svoju uslugu</div>
              </div>

              <div className="izabrani-resursi-lista">
                {lokalniResursi.length === 0 ? (
  <div className="prazno-resursi">Niste dodali uslugu.</div>
) : (
  lokalniResursi.map((usluga, idx) => (
    <div key={usluga.id} className="resurs-kartica small">
      <div className="resurs-info">
        <span className="resurs-naziv">{usluga.Naziv}</span>
        <span className="resurs-paket">{usluga.Opis}</span>
        <span className="resurs-cena">Količina: {usluga.Kolicina}</span>
      </div>
      <button
        className="ukloni-btn"
        onClick={() => handleRemoveLokalnaUsluga(usluga.id)}
      >
        x
      </button>
    </div>
  ))
)}
                {(dogadjaj.TvojeUsluge || []).map((r, idx) => (
                  <div/>
                ))}
              </div>
              <hr className="sekcija-linija" />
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
                  <option value="">Bez filtera</option>
                  {gradovi.map((grad) => (
                  <option value={grad} key={grad}>{grad}</option>
                   ))}
                </select>
                <select value={kategorijeFilter} onChange={(e) => setKategorijeFilter(e.target.value)}>
                 <option value="">Bez filtera</option>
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
                  {dostupneUsluge?.length === 0 && (
                    <div className="modal-resurs-item prazno">Nema resursa za izbor.</div>
                  )}
                </div>
                <button
                  className="modal-zatvori-btn"
                  onClick={() => {
                    setModalOpen(false);
                    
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

  <div className="modal-resurs-lista-paketaa">
   {usluga?.nizCena?.map((paket, idx) => {
  const key = `${usluga.id}-${paket.id}`;
  const isChecked = checkedMap[key] || false;

  return (
    <div key={key} className="paket-karticaa">
      <div className="paket-levo">
        <b>{paket.nazivUsluge}</b>
        <div className="paket-nacin">{paket.nacinNaplacivanja}</div>
      </div>
      <div className="paket-desno">{paket.cenaUsluge} RSD</div>
      <input
        type="checkbox"
        checked={isChecked}
        onChange={() => {
          if (isChecked) {
            handleRemovePaket(usluga.id, paket.nazivUsluge);
          } else {
            handleAddPaket(usluga, paket);
          }
          setCheckedMap((prev) => ({
            ...prev,
            [key]: !isChecked
          }));
        }}
      />
    </div>
  );
})}
  </div>
<button
  className="modal-zatvori-btn"
  onClick={() => handleAddResurs(usluga, izabraniPaket)}
  disabled={izabraniPaket?.length === 0}
>
  Potvrdi
</button>
    <button
    className="modal-zatvori-btn"
    onClick={() => {
      setIzabraniPaketi([]);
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

     {KreirajUsluguOpen && (
  <div className="modal-bg" onClick={() => setKreirajUsluguOpen(false)}>
    <div className="KreirajSvojuUslugu" onClick={(e) => e.stopPropagation()}>
      <button onClick={() => setKreirajUsluguOpen(false)}>Zatvori</button>
      {/* sadržaj forme */}
      <h2>Dodaj svoju uslugu</h2>
<div className="form-polje">
  <label>Naziv usluge:</label>
  <input
    type="text"
    value={nazivUsluge != "" ? nazivUsluge : ""}
    onChange={(e) => setNazivUsluge(e.target.value)}
    placeholder="Unesite naziv"
    required
  />
</div>
<div className="form-polje">
  <label>Opis:</label>
  <textarea
    value={opisUsluge}
    onChange={(e) => setOpisUsluge(e.target.value)}
    placeholder="Unesite opis"
  />
</div>
<div className="form-polje">
  <label>Količina:</label>
  <input
    type="number"
    value={kolicinaUsluge}
    onChange={(e) => setKolicinaUsluge(parseInt(e.target.value))}
    min={1}
    required
  />
</div>
<button
  onClick={() => {
    if (!nazivUsluge.trim()) {
      alert("Molimo unesite naziv usluge.");
      return;
    }

    const novaUsluga = {
      id: Date.now().toString(),
      Naziv: nazivUsluge.trim(),
      Opis: opisUsluge.trim(),
      Kolicina: kolicinaUsluge,
    };
    
    setLokalniResursi(prev => [...prev, novaUsluga]);
    handleAddTvojaUsluga(novaUsluga);
    setNazivUsluge("");
    setOpisUsluge("");
    setKolicinaUsluge(1);
    setKreirajUsluguOpen(false);
  }}
>
  Dodaj uslugu
</button>

    </div>
  </div>
)}
  {prikaziDodatuUslugu && uslugaZaPrikaz && (
  <div className="modal-bg" onClick={() => setPrikaziDodatuUslugu(false)}>
    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
      <h2>{uslugaZaPrikaz.naziv}</h2>
      <img
        src={uslugaZaPrikaz.slike ==null || uslugaZaPrikaz.slike.length == 0 ? "" : `data:image/jpeg;base64,${uslugaZaPrikaz.slike[0]}`}
        alt="Usluga"
        style={{ width: "100%", maxHeight: 300, objectFit: "cover", borderRadius: 10 }}
      />
      <p><b>Lokacija:</b> {uslugaZaPrikaz.lokacija}</p>
      {uslugaZaPrikaz.opis && <p><b>Opis:</b> {uslugaZaPrikaz.opis}</p>}
      <div className="paketiUsluge">
        
      {uslugaZaPrikaz.izabraniPaket && uslugaZaPrikaz?.izabraniPaket?.map((paket) =>(
        <div className="paketic">
          <p><b>Paket:</b> {paket.nazivUsluge}</p>
          <p><b>Cena:</b> {paket.cenaUsluge} RSD</p>
          <p><b>Način naplate:</b> {paket.nacinNaplacivanja}</p>
        </div>
      ))}
      
      </div>
      <button onClick={() => setPrikaziDodatuUslugu(false)} style={{ marginTop: 15 }}>
        Zatvori
      </button>
    </div>
  </div>
)}

    </div>
  );
}
