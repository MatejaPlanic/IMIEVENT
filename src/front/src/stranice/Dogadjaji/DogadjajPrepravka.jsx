import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
// Fi ikone su zamenjene inline SVG-ovima
import "./DogadjajUredi.css";
import UlogovanHeder from "../../komponente/HederLogovan";
import Footer from "../../komponente/Footer";
import UslugaKartica from "../../komponente/UslugaKartica";
const FiCalendar = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="feather feather-calendar"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>;
const FiClock = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="feather feather-clock"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>;
const FiTrash2 = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="feather feather-trash-2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>;
const FiPlusCircle = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="feather feather-plus-circle"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="16"></line><line x1="8" y1="12" x2="16" y2="12"></line></svg>;
// Dodate Lucide ikone kao inline SVG komponente
const FiTicket = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 14.99V7c0-1.1.9-2 2-2h16c1.1 0 2 .9 2 2v7.99c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2z"/><circle cx="8" cy="11" r="2"/><path d="M12 11h8"/></svg>;
const FiPackage = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12.89 1.45l8 4A2 2 0 0 1 22 7.24v9.52a2 2 0 0 1-1.11 1.79l-8 4a2 2 0 0 1-1.79 0l-8-4a2 2 0 0 1-1.11-1.79V7.24a2 2 0 0 1 1.11-1.79l8-4a2 2 0 0 1 1.79 0z"/><polyline points="2.32 6.78 12 12.55 21.68 6.78"/><line x1="12" y1="22.55" x2="12" y2="12.55"/></svg>;
const FiMapPin = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 21.7C17.3 17 22 13.5 22 10a8 8 0 0 0-16 0c0 3.5 4.7 7 10 11.7z"/><circle cx="12" cy="10" r="3"/></svg>;
const FiInfo = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="8"/></svg>;
const FiTag = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.5 4.5l-1.5-1.5a2.12 2.12 0 0 0-3 0L3 16v5h5L20.5 7.5a2.12 2.12 0 0 0 0-3z"/><polyline points="14.5 3.5 17 6 20.5 2.5"/><line x1="17.5" y1="6.5" x2="10" y2="14"/></svg>;
const FiDollarSign = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>;
const FiUsers = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>;
const FiGrid3X3 = (props) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="12" y1="3" x2="12" y2="21"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="21"/><line x1="15" y1="3" x2="15" y2="21"/></svg>;


const styles = `
/* ------------------ OSNOVNE DEFINICIJE I VARIJABLE ------------------ */
/* Definišemo CSS varijable za boje, senke, razmake i zaobljenja.
   Ovo olakšava održavanje i omogućava brze promene dizajna. */

`;

export default function DogadjajUredi() {
  const { id } = useParams();
  const [dogadjaj, setDogadjaj] = useState(null);
  const [prikazKarte,setPrikazKarte] = useState(true);
  const [prikazResurs,setPrikazResurs] = useState(false);
  const [loading, setLoading] = useState(true);
  const [novaSesija, setNovaSesija] = useState({
    datumPocetka: "",
    vremePocetka: "",
    datumKraja: "",
    vremeKraja: "",
  });

  // Stanje za novu kartu
  const [novaKarta, setNovaKarta] = useState({
    naziv: "",
    cena: "",
    dostupneKarte: null, // null za neograničeno, broj za ograničeno
    sesije: [],
  });
  // Stanje za inpute sesije za novu kartu
  const [novaKartaNovaSesija, setNovaKartaNovaSesija] = useState({
    datumPocetka: "",
    vremePocetka: "",
    datumKraja: "",
    vremeKraja: "",
  });

  const [kartaError, setKartaError] = useState(""); // Greške za dodavanje nove karte
  const [sesijaError, setSesijaError] = useState(""); // Greške za sesije događaja
  const [nemaKarata, setNemaKarata] = useState(false);
  // Stanje za greške pojedinačnih karata pri ažuriranju
  const [kartaUpdateErrors, setKartaUpdateErrors] = useState({});
  const [isServicePopupOpen, setIsServicePopupOpen] = useState(false);
const [selectedService, setSelectedService] = useState(null);
const [isAddServicePopupOpen, setIsAddServicePopupOpen] = useState(false);
// Funkcija za otvaranje popup-a sa detaljima usluge
const handleViewServiceDetails = (usluga,idx) => {
  setSelectedService(usluga);
  setSelectedServiceIdx(idx);
  setIsServicePopupOpen(true);
};

// Funkcija za otvaranje popup-a za dodavanje usluge
const handleAddServiceClick = () => {
  setIsAddServicePopupOpen(true);
};

// Funkcija za zatvaranje svih popup-ova
const handleClosePopup = () => {
  setIsServicePopupOpen(false);
  setIsAddServicePopupOpen(false);
  setSelectedService(null);
};

  const [selectedServiceIdx, setSelectedServiceIdx] = useState(null);
  const openPopup = (usluga, idx) => {
  setSelectedService(usluga);
  setSelectedServiceIdx(idx);
  setIsServicePopupOpen(true);
};
const [confirmPopup, setConfirmPopup] = useState({
  open: false,
  uslugaIndex: null,
  paketIndex: null,
});
const [modalOpen,setModalOpen]=useState(false);
const [modalResurs,setModalResurs]=useState(null);
const [lokacijaFilter,setLokacijaFilter] =useState("");
const [pretragaFilter,setPretragaFilter]=useState("");
const [strana,setStrana]=useState();
const [velicinaStrane,setVelicinaStrane]=useState();
const [kategorijeFilter,setKategorijeFilter]=useState("");
const [usluga,setUsluga]=useState();
const [korisnik,setKorisnik]=useState();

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
  const [imaJos,setImaJos]=useState();
  const [dostupneUsluge,setDostupneUsluge]=useState();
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
      console.log(dostupneUsluge);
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
          } catch (err) {
            console.error("Greška prilikom fetchovanja:", err);
          }
        };
        fetchFiltered();
        UzmiUsluguIKorisnika();
    }, [modalResurs]);
  
    
    
    useEffect(()=>{
    fetchFiltered();
    },[pretragaFilter,kategorijeFilter,lokacijaFilter,strana]);
     
      
const confirmRemovePaket = () => {
  if (confirmPopup.uslugaId !== null && confirmPopup.paketIndex !== null) {
    handleTogglePaket(confirmPopup.uslugaId, confirmPopup.paketIndex);
  }
  console.log(dogadjaj);
  setConfirmPopup({ open: false, uslugaId: null, paketIndex: null });
};
  const handleToggleSelectedPackage = (uslugaIndex, paketIndex, isChecked) => {
     if (!isChecked) {
    // samo otvori confirm popup
    setConfirmPopup({ open: true, uslugaIndex, paketIndex });
  }
  else{
    setDogadjaj(prevDogadjaj => {
      const updatedUsluge = [...prevDogadjaj.usluge];
      const targetUsluga = { ...updatedUsluge[uslugaIndex] };

      if (!targetUsluga.izabraniPaket) {
        targetUsluga.izabraniPaket = [];
      }

      // Ako je checkbox odznačena, ukloni paket
      if (!isChecked) { 
        targetUsluga.izabraniPaket = targetUsluga.izabraniPaket.filter(
          (_, idx) => idx !== paketIndex
        );
      }
      // Logika za dodavanje paketa (ako je potrebno) bi bila izvan ove funkcije,
      // npr. u modal-u za dodavanje nove usluge.

      updatedUsluge[uslugaIndex] = targetUsluga;
      return { ...prevDogadjaj, usluge: updatedUsluge };
    
    });}
  };
  const handleChange = (e) => {
    const { name, value } = e.target;
    setDogadjaj((prev) => ({ ...prev, [name]: value }));
  };

  // Handler za promenu tipa broja karata za POSTOJEĆE karte
  const handleTipBrojaKarataChange = (kartaIndex, tip) => {
    const updatedKarte = [...dogadjaj.karte];
    if (tip === "ograniceno") {
      updatedKarte[kartaIndex].dostupneKarte =
        updatedKarte[kartaIndex].dostupneKarte || 1; // podrazumevano 1
    } else {
      updatedKarte[kartaIndex].dostupneKarte = null;
    }
    setDogadjaj((prev) => ({ ...prev, karte: updatedKarte }));
  };

  // Handler za promenu broja karata za POSTOJEĆE karte
  const handleBrojKarataChange = (kartaIndex, value) => {
    const updatedKarte = [...dogadjaj.karte];
    updatedKarte[kartaIndex].dostupneKarte = Number(value);
    setDogadjaj((prev) => ({ ...prev, karte: updatedKarte }));
  };

  // Handler za dodavanje NOVE karte
  const handleAddNewKarta = () => {
    // Validacija pre dodavanja nove karte
    if (!novaKarta.naziv || novaKarta.cena === "") {
      setKartaError("Popunite naziv i cenu za novu kartu!");
      return;
    }
    if (novaKarta.sesije.length === 0) {
      setKartaError("Nova karta mora imati bar jednu sesiju!");
      return;
    }

    setDogadjaj((prev) => ({
      ...prev,
      karte: [...(prev.karte || []), novaKarta],
    }));
    // Resetuj stanje nove karte
    setNovaKarta({ naziv: "", cena: "", dostupneKarte: null, sesije: [] });
    setNovaKartaNovaSesija({ datumPocetka: "", vremePocetka: "", datumKraja: "", vremeKraja: "" });
    setKartaError(""); // Očisti grešku nakon uspešnog dodavanja
    setNemaKarata(false); // Ako je prethodno bilo "nema karata", sada postoji
  };

  // Handler za uklanjanje karte (nije korišćen u UI, ali je ovde)
  const handleRemoveKarta = (index) => {
    setDogadjaj({
      ...dogadjaj,
      karte: dogadjaj.karte.filter((_, i) => i !== index),
    });
  };

  const todayString = () => {
    const d = new Date();
    return d.toISOString().split("T")[0];
  };

  const minDateString = () => todayString();
  const [noveSesijeKarata, setNoveSesijeKarata] = useState({});

  // Handler za promenu sesije za POSTOJEĆU kartu
  const handleNovaSesijaChange = (kartaIndex, field, value) => {
    setNoveSesijeKarata((prev) => ({
      ...prev,
      [kartaIndex]: {
        ...prev[kartaIndex],
        [field]: value,
      },
    }));
  };

  // Handler za dodavanje sesije za POSTOJEĆU kartu
  const handleAddSesijaKarti = (kartaIndex) => {
    const sesija = noveSesijeKarata[kartaIndex] || {};
    const { datumPocetka, vremePocetka, datumKraja, vremeKraja } = sesija;

    if (!datumPocetka || !vremePocetka || !datumKraja || !vremeKraja) {
      setKartaUpdateErrors(prev => ({ ...prev, [kartaIndex]: "Popunite sva polja za sesiju karte!" }));
      return;
    }

    const updatedKarte = [...dogadjaj.karte];
    updatedKarte[kartaIndex] = {
      ...updatedKarte[kartaIndex],
      sesije: [
        ...(updatedKarte[kartaIndex].sesije || []),
        { datumPocetka, vremePocetka, datumKraja, vremeKraja },
      ],
    };

    setDogadjaj((prev) => ({ ...prev, karte: updatedKarte }));

    // Reset za tu kartu
    setNoveSesijeKarata((prev) => ({
      ...prev,
      [kartaIndex]: {
        datumPocetka: "",
        vremePocetka: "",
        datumKraja: "",
        vremeKraja: "",
      },
    }));
    setKartaUpdateErrors(prev => ({ ...prev, [kartaIndex]: "" })); // Očisti grešku nakon uspešnog dodavanja
  };
const handleTogglePaket = (uslugaId, paketIdx) => {
  setDogadjaj((prev) => {
    const noveUsluge = prev.usluge.map((usluga) => {
      if (usluga.idZaDogadjaj === uslugaId) {
        const noviPaketi = usluga.izabraniPaket.filter((_, idx) => idx !== paketIdx);

        // ako je baš ovaj usluga == selectedService, update i njega
        if (selectedService && selectedService.idZaDogadjaj === uslugaId) {
          setSelectedService({ ...selectedService, izabraniPaket: noviPaketi });
        }

        return { ...usluga, izabraniPaket: noviPaketi };
      }
      return usluga;
    });

    return { ...prev, usluge: noveUsluge };
  });
};
  // Handler za uklanjanje sesije za POSTOJEĆU kartu
  const handleRemoveSesijaKarte = (kartaIndex, sesijaIndex) => {
    const updatedKarte = [...dogadjaj.karte];
    updatedKarte[kartaIndex] = {
      ...updatedKarte[kartaIndex],
      sesije: updatedKarte[kartaIndex].sesije.filter((_, i) => i !== sesijaIndex),
    };
    setDogadjaj((prev) => ({ ...prev, karte: updatedKarte }));
  };

  // Handleri za polja nove karte
  const handleNewKartaChange = (e) => {
    const { name, value } = e.target;
    setNovaKarta(prev => ({ ...prev, [name]: value }));
  };

  // Handleri za radio dugmiće tipa broja karata za NOVU kartu
  const handleNewKartaTipBrojaKarataChange = (tip) => {
    setNovaKarta(prev => ({
      ...prev,
      dostupneKarte: tip === "ograniceno" ? (prev.dostupneKarte || 1) : null,
    }));
  };

  // Handleri za input broja karata za NOVU kartu
  const handleNewKartaBrojKarataChange = (value) => {
    setNovaKarta(prev => ({ ...prev, dostupneKarte: Number(value) }));
  };

  // Handleri za inpute sesije za NOVU kartu
  const handleNewKartaNovaSesijaChange = (field, value) => {
    setNovaKartaNovaSesija(prev => ({ ...prev, [field]: value }));
  };

  // Handler za dodavanje sesije za NOVU kartu
  const handleAddNewKartaSesija = () => {
    const { datumPocetka, vremePocetka, datumKraja, vremeKraja } = novaKartaNovaSesija;
    if (!datumPocetka || !vremePocetka || !datumKraja || !vremeKraja) {
      setKartaError("Popunite sva polja za sesiju nove karte!");
      return;
    }
    setNovaKarta(prev => ({
      ...prev,
      sesije: [...(prev.sesije || []), { datumPocetka, vremePocetka, datumKraja, vremeKraja }]
    }));
    setNovaKartaNovaSesija({ datumPocetka: "", vremePocetka: "", datumKraja: "", vremeKraja: "" }); // Resetuj inpute sesije za novu kartu
    setKartaError(""); // Resetuj grešku nakon uspešnog dodavanja
  };

  // Handler za uklanjanje sesije za NOVU kartu
  const handleRemoveNewKartaSesija = (sesijaIndex) => {
    setNovaKarta(prev => ({
      ...prev,
      sesije: prev.sesije.filter((_, i) => i !== sesijaIndex)
    }));
  };

  // Handler za ažuriranje postojeće karte
  const handleUpdateExistingKarta = (kartaIndex) => {
    const currentKarta = dogadjaj.karte[kartaIndex];

    if (!currentKarta.naziv || currentKarta.cena === "") {
      setKartaUpdateErrors(prev => ({ ...prev, [kartaIndex]: "Popunite naziv i cenu za kartu!" }));
      return;
    }
    if (!currentKarta.sesije || currentKarta.sesije.length === 0) {
      setKartaUpdateErrors(prev => ({ ...prev, [kartaIndex]: "Karta mora imati bar jednu sesiju!" }));
      return;
    }
    
    // Ovde bi išla logika za slanje podataka na backend (npr. PUT API poziv)
    console.log("Ažuriranje karte:", currentKarta);
    setKartaUpdateErrors(prev => ({ ...prev, [kartaIndex]: "" })); // Očisti grešku ako je ažuriranje uspešno
    // Primer: fetch(`/api/updateKarta/${currentKarta.id}`, { method: 'PUT', body: JSON.stringify(currentKarta) });
  };


  useEffect(() => {
    if (!id) return;
    const ac = new AbortController();
    let mounted = true;

    (async () => {
      try {
        const res = await fetch(
          `http://localhost:5167/api/VratiDogadjajId/${id}`,
          {
            signal: ac.signal,
          }
        );
        const data = await res.json();
        if (!mounted) return;
        
        // Mock usluge ako nisu prisutne u dobijenim podacima
        if (!data.usluge) {
          data.usluge = [
            {
              id: "mock_usluga_id_1",
              KorisnikId: "user123",
              naziv: "Čišćenje Događaja",
              nizSesija: [{ datum: "2025-08-20", vremePocetno: "09:00", vremeKrajnje: "17:00" }],
              lokacija: "Beograd, Sajam",
              opis: "Profesionalno čišćenje nakon događaja.",
              nizCena: [{ nazivUsluge: "Standardno čišćenje", cenaUsluge: 150.0, nacinNaplacivanja: "Po satu" }],
              SlikeBase64: ["https://placehold.co/100x100/A0A0FF/000000?text=Slika1", "https://placehold.co/100x100/FFB0B0/000000?text=Slika2"],
              Kategorije: ["Čišćenje", "Održavanje"],
              kategorija: "Usluge za događaje",
              izabraniPaket: [{ nazivUsluge: "Osnovni paket", cenaUsluge: 1000.0, nacinNaplacivanja: "Fiksno" }]
            },
            {
              id: "mock_usluga_id_2",
              KorisnikId: "user124",
              naziv: "Obezbeđenje Događaja",
              nizSesija: [{ datum: "2025-08-20", vremePocetno: "18:00", vremeKrajnje: "23:00" }],
              lokacija: "Novi Sad, Spens",
              opis: "Profesionalno obezbeđenje sa obučnim osobljem.",
              nizCena: [{ nazivUsluge: "Po obezbeđivaču", cenaUsluge: 25.0, nacinNaplacivanja: "Po satu" }],
              SlikeBase64: ["https://placehold.co/100x100/A0FFB0/000000?text=Security"],
              Kategorije: ["Obezbeđenje"],
              kategorija: "Sigurnost",
              izabraniPaket: null
            }
          ];
        }
    const imaKarata = data.karte && data.karte.length > 0;
      if (imaKarata) {
        // Proverava da li postoji neka karta sa cenom > 0
        const imaPlacenihKarata = data.karte.some(karta => parseFloat(karta.cena) > 0);
        setNemaKarata(!imaPlacenihKarata);
      } else {
        setNemaKarata(true);
      }
        setDogadjaj(data);
        setLoading(false);
        // Prilagodite proveru da li ima karata - proverite da li je niz prazan
        if (!data.karte || data.karte.length === 0)
          setNemaKarata(true);
        else setNemaKarata(false);
        console.log(data.karte);
        const token = sessionStorage.getItem("token");
        if (token) {
          fetch("http://localhost:5167/api/Aktivnost", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: "Bearer " + token,
            },
            body: JSON.stringify({
              Tip: "Pregled",
              Aktivnost: `Pogledali ste detalje događaja: ${data.naziv}`,
              datum: todayString(),
            }),
          }).catch(() => {});
        }
      } catch (e) {
        if (e.name !== "AbortError" && mounted) {
          setLoading(false);
        }
      }
    })();

    return () => {
      mounted = false;
      ac.abort();
    };
  }, [id]);

  const PromeniNazivDogadjaja = (e) => {
    setDogadjaj({ ...dogadjaj, [e.target.name]: e.target.value });
  };

  const handleAddSesija = () => {
    const { datumPocetka, vremePocetka, datumKraja, vremeKraja } = novaSesija;
    if (!datumPocetka || !vremePocetka || !datumKraja || !vremeKraja) {
      setSesijaError("Popunite sva polja za sesiju!");
      return;
    }
    setDogadjaj({
      ...dogadjaj,
      sesije: [
        ...(dogadjaj.sesije || []),
        { datumPocetka, vremePocetka, datumKraja, vremeKraja },
      ],
    });
    setNovaSesija({
      datumPocetka: "",
      vremePocetka: "",
      datumKraja: "",
      vremeKraja: "",
    });
    setSesijaError("");
  };

  const handleRemoveSesija = (index) => {
    setDogadjaj({
      ...dogadjaj,
      sesije: dogadjaj.sesije.filter((_, i) => i !== index),
    });
  };

  if (loading) return <p>Učitavanje...</p>;
  if (!dogadjaj) return <p>Nema podataka</p>;

  return (
     <>
      <style>{styles}</style> {/* Ugrađeni stilovi */}
      <UlogovanHeder />
      <div className="dogadjaj-uredi">
        <div className="page-wrapper">
          <div className="form-grid">
            {/* Leva kolona: Osnovne informacije o događaju */}
            <div className="card">
              <h2 className="formcard-title">
                <FiInfo size={24} /> Osnovne Informacije
              </h2>

              <div className="form-group">
                <label htmlFor="naziv">
                  Naziv <span className="zvezdica">*</span>
                </label>
                <input
                  type="text"
                  id="naziv"
                  name="naziv"
                  value={dogadjaj.naziv}
                  onChange={PromeniNazivDogadjaja}
                  placeholder="Unesite naziv događaja"
                />
              </div>

              <div className="form-group">
                <label htmlFor="opis">
                  Opis <span className="zvezdica">*</span>
                </label>
                <textarea
                  id="opis"
                  name="opis"
                  value={dogadjaj.opis}
                  onChange={PromeniNazivDogadjaja}
                  rows="4"
                  placeholder="Detaljan opis vašeg događaja..."
                ></textarea>
                
              </div>

              <div className="form-group">
                <label htmlFor="lokacija">
                  <FiMapPin size={18} /> Gde se nalazi vaš dogadjaj <span className="zvezdica">*</span>
                </label>
                <select
                  id="lokacija"
                  name="lokacija"
                  value={dogadjaj.lokacija}
                  onChange={handleChange}
                >
                  <option value="" disabled>
                    Izaberite lokaciju
                  </option>
                  {gradovi.map((grad, idx) => (
                    <option key={idx} value={grad}>
                      {grad}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Desna kolona: Datum i Vreme Sesija */}
            <div className="card">
              <h2 className="formcard-title blue-title">
                <FiCalendar size={24} /> Datum i Vreme
              </h2>
              {dogadjaj.sesije && dogadjaj.sesije.length > 0 ? (
                <>
                  <div className="sesija-heder">
                    <span>Datum poč.</span>
                    <span>Vreme poč.</span>
                    <span>Datum kraja</span>
                    <span>Vreme kraja</span>
                    <span>Akcija</span>
                  </div>
                  {dogadjaj.sesije.map((sesija, i) => (
                    <div key={i} className="sesija-itemm">
                      <span>
                        <FiCalendar size={18} /> {sesija.datumPocetka}
                      </span>
                      <span>
                        <FiClock size={18} /> {sesija.vremePocetka}
                      </span>
                      <span>
                        <FiCalendar size={18} /> {sesija.datumKraja}
                      </span>
                      <span>
                        <FiClock size={18} /> {sesija.vremeKraja}
                      </span>
                      <button type="button" onClick={() => handleRemoveSesija(i)} title="Ukloni sesiju">
                        <FiTrash2 size={18} />
                      </button>
                    </div>
                  ))}
                </>
              ) : (
                <p className="no-sessions">Nema kreiranih sesija</p>
              )}

              <div className="datetime-row">
                <input
                  type="date"
                  value={novaSesija.datumPocetka}
                  min={minDateString()}
                  onChange={(e) =>
                    setNovaSesija({ ...novaSesija, datumPocetka: e.target.value })
                  }
                  title="Datum početka"
                />
                <input
                  type="time"
                  value={novaSesija.vremePocetka}
                  onChange={(e) =>
                    setNovaSesija({ ...novaSesija, vremePocetka: e.target.value })
                  }
                  title="Vreme početka"
                />
                <input
                  type="date"
                  value={novaSesija.datumKraja}
                  min={novaSesija.datumPocetka || minDateString()}
                  onChange={(e) =>
                    setNovaSesija({ ...novaSesija, datumKraja: e.target.value })
                  }
                  title="Datum kraja"
                />
                <input
                  type="time"
                  value={novaSesija.vremeKraja}
                  onChange={(e) =>
                    setNovaSesija({ ...novaSesija, vremeKraja: e.target.value })
                  }
                  title="Vreme kraja"
                />
                <button type="button" onClick={handleAddSesija} title="Dodaj sesiju">
                  <FiPlusCircle size={22} />
                </button>
              </div>

              {sesijaError && <div className="sesija-error">{sesijaError}</div>}
            </div>
          </div>

          {/* Sekcija za karte / resurse (prekidači) */}
          <div className="karte-toggle-buttons"> {/* Promenjeno iz karte-wrapperr u karte-toggle-buttons */}
            <button
              onClick={() => { setPrikazKarte(true); setPrikazResurs(false); }}
              className={prikazKarte ? "active" : ""}
            >
              <h3>
                <FiTicket size={20} /> Karte
              </h3>
            </button>
            <button
              onClick={() => { setPrikazResurs(true); setPrikazKarte(false); }}
              className={prikazResurs ? "active" : ""}
            >
              <h3>
                <FiPackage size={20} /> Resursi
              </h3>
            </button>
          </div>

          {prikazKarte ? (
            <div className="card ticket-management-card"> {/* Nova kartica za upravljanje kartama */}
              <div className="karte-options">
                <label>
                  <input
                    type="radio"
                    checked={nemaKarata}
                    onChange={() => setNemaKarata(true)}
                  />
                  Besplatno
                </label>

                <label>
                  <input
                    type="radio"
                    checked={!nemaKarata}
                    onChange={() => setNemaKarata(false)}
                  />
                  Sa kartama
                </label>
              </div>

              {nemaKarata ? (
                <div className="karte-info-besplatno">
                  🎉 Ovaj događaj je besplatan!
                </div>
              ) : (
                <>
                  {dogadjaj.karte && dogadjaj.karte.map((karta, i) => (
                    <div key={i} className="karte-sale-form">
                      <h3 className="formcard-title">
                          <FiTag size={20} /> Karta: {karta.naziv || "Naziv karte"}
                      </h3>
                      <div className="karte-sale-section">
                        <div className="karte-sale-row">
                          <input
                            className="karte-sale-input"
                            type="text"
                            placeholder="Naziv karte"
                            value={karta.naziv}
                            onChange={(e) => {
                              const updatedKarte = [...dogadjaj.karte];
                              updatedKarte[i].naziv = e.target.value;
                              setDogadjaj({ ...dogadjaj, karte: updatedKarte });
                              setKartaUpdateErrors(prev => ({ ...prev, [i]: "" }));
                            }}
                          />
                          <div className="karte-cena-opcije">
                            <input
                              className="karte-sale-input"
                              type="number"
                              min={0}
                              placeholder="Cena"
                              value={karta.cena}
                              onChange={(e) => {
                                const updatedKarte = [...dogadjaj.karte];
                                updatedKarte[i].cena = e.target.value;
                                setDogadjaj({ ...dogadjaj, karte: updatedKarte });
                                setKartaUpdateErrors(prev => ({ ...prev, [i]: "" }));
                              }}
                            />
                            <div className="radio-group">
                              <label className="radio-label">
                                <input type="radio" name={`tipCene-${i}`} checked={karta.cena !== "" && parseFloat(karta.cena) > 0} onChange={() => {
                                  const updatedKarte = [...dogadjaj.karte];
                                  updatedKarte[i].cena = updatedKarte[i].cena === "0" ? "1" : (updatedKarte[i].cena || "1");
                                  setDogadjaj({ ...dogadjaj, karte: updatedKarte });
                                  setKartaUpdateErrors(prev => ({ ...prev, [i]: "" }));
                                }} /> Plaćena
                              </label>
                              <label className="radio-label">
                                <input type="radio" name={`tipCene-${i}`} checked={karta.cena === "0"} onChange={() => {
                                  const updatedKarte = [...dogadjaj.karte];
                                  updatedKarte[i].cena = "0";
                                  setDogadjaj({ ...dogadjaj, karte: updatedKarte });
                                  setKartaUpdateErrors(prev => ({ ...prev, [i]: "" }));
                                }} /> Besplatna
                              </label>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="karte-sale-section">
                        <h4 className="formcard-title smaller">
                          <FiCalendar size={18} /> Sesije za ovu kartu
                        </h4>
                        {karta.sesije?.length > 0 ? (
                          <div className="sesija-list">
                            {karta.sesije.map((sesija, si) => (
                              <div key={si} className="karte-sesija-item">
                                <span>
                                  <FiCalendar size={15} /> {sesija.datumPocetka} {sesija.vremePocetka}
                                </span>
                                <span>
                                  <FiClock size={15} /> {sesija.datumKraja} {sesija.vremeKraja}
                                </span>
                                <button onClick={() => handleRemoveSesijaKarte(i, si)} title="Ukloni sesiju">
                                  <FiTrash2 size={15} />
                                </button>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="no-sessions">Nema dodatih sesija za ovu kartu.</p>
                        )}

                        <div className="karte-sale-row">
                          <input
                            className="karte-sale-input"
                            type="date"
                            value={dogadjaj.karte[i]?.novaSesijaZaKartu?.datumPocetka || ""}
                            onChange={(e) => handleNovaSesijaChange(i, "datumPocetka", e.target.value)}
                          />
                          <input
                            className="karte-sale-input"
                            type="time"
                            value={dogadjaj.karte[i]?.novaSesijaZaKartu?.vremePocetka || ""}
                            onChange={(e) => handleNovaSesijaChange(i, "vremePocetka", e.target.value)}
                          />
                          <input
                            className="karte-sale-input"
                            type="date"
                            value={dogadjaj.karte[i]?.novaSesijaZaKartu?.datumKraja || ""}
                            onChange={(e) => handleNovaSesijaChange(i, "datumKraja", e.target.value)}
                          />
                          <input
                            className="karte-sale-input"
                            type="time"
                            value={dogadjaj.karte[i]?.novaSesijaZaKartu?.vremeKraja || ""}
                            onChange={(e) => handleNovaSesijaChange(i, "vremeKraja", e.target.value)}
                          />
                          <button
                            type="button"
                            className="karte-sale-add-btn"
                            onClick={() => handleAddSesijaKarti(i)}
                            title="Dodaj sesiju karti"
                          >
                            <FiPlusCircle size={22} />
                          </button>
                        </div>
                        {kartaUpdateErrors[i] && <div className="karta-error">{kartaUpdateErrors[i]}</div>}
                      </div>

                      <div className="karte-sale-footer">
                        <div className="karte-broj-opcije">
                          {karta.dostupneKarte !== null && (
                            <input
                              className="karte-sale-input karte-broj-input"
                              type="number"
                              min={1}
                              value={karta.dostupneKarte}
                              onChange={(e) => handleBrojKarataChange(i, e.target.value)}
                              placeholder="Broj karata"
                            />
                          )}
                          <div className="radio-group">
                            <label className="radio-label">
                              <input
                                type="radio"
                                name={`tipBrojaKarata-${i}`}
                                checked={karta.dostupneKarte !== null}
                                onChange={() => handleTipBrojaKarataChange(i, "ograniceno")}
                              />{" "}
                              Ograničeno
                            </label>
                            <label className="radio-label">
                              <input
                                type="radio"
                                name={`tipBrojaKarata-${i}`}
                                checked={karta.dostupneKarte === null}
                                onChange={() => handleTipBrojaKarataChange(i, "neograniceno")}
                              />{" "}
                              Neograničeno
                            </label>
                          </div>
                        </div>
                        <button type="button" className="karte-add-btn" onClick={() => handleUpdateExistingKarta(i)} title="Ažuriraj kartu">
                          <FiPlusCircle size={20} /> Ažuriraj kartu
                        </button>
                      </div>
                    </div>
                  ))}

                  {/* Novi obrazac za dodavanje karte */}
                  <div className="karte-sale-form new-karta-form">
                    <h3 className="formcard-title">
                      <FiPlusCircle size={22} /> Dodaj Novu Kartu
                    </h3>
                    <div className="karte-sale-section">
                      <div className="karte-sale-row">
                        <input
                          className="karte-sale-input"
                          type="text"
                          placeholder="Naziv nove karte"
                          name="naziv"
                          value={novaKarta.naziv}
                          onChange={handleNewKartaChange}
                        />
                        <div className="karte-cena-opcije">
                          <input
                            className="karte-sale-input"
                            type="number"
                            min={0}
                            placeholder="Cena"
                            name="cena"
                            value={novaKarta.cena}
                            onChange={handleNewKartaChange}
                          />
                          <div className="radio-group">
                            <label className="radio-label">
                              <input type="radio" name="tipCeneNewKarta" checked={novaKarta.cena !== "" && parseFloat(novaKarta.cena) > 0} onChange={() => setNovaKarta(prev => ({ ...prev, cena: "1" }))} /> Plaćena
                            </label>
                            <label className="radio-label">
                              <input type="radio" name="tipCeneNewKarta" checked={novaKarta.cena === "0"} onChange={() => setNovaKarta(prev => ({ ...prev, cena: "0" }))} /> Besplatna
                            </label>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="karte-sale-section">
                      <h4 className="formcard-title smaller">
                        <FiCalendar size={18} /> Sesije za novu kartu
                      </h4>
                      {novaKarta.sesije?.length > 0 ? (
                        <div className="sesija-list">
                          {novaKarta.sesije.map((sesija, si) => (
                            <div key={si} className="karte-sesija-item">
                              <span>
                                <FiCalendar size={15} /> {sesija.datumPocetka} {sesija.vremePocetka}
                              </span>
                              <span>
                                <FiClock size={15} /> {sesija.datumKraja} {sesija.vremeKraja}
                              </span>
                              <button onClick={() => handleRemoveNewKartaSesija(si)} title="Ukloni sesiju">
                                <FiTrash2 size={15} />
                              </button>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="no-sessions">Nema dodatih sesija za ovu kartu.</p>
                      )}

                      <div className="karte-sale-row">
                        <input
                          className="karte-sale-input"
                          type="date"
                          value={novaKartaNovaSesija.datumPocetka}
                          min={minDateString()}
                          onChange={(e) => handleNewKartaNovaSesijaChange("datumPocetka", e.target.value)}
                        />
                        <input
                          className="karte-sale-input"
                          type="time"
                          value={novaKartaNovaSesija.vremePocetka}
                          onChange={(e) => handleNewKartaNovaSesijaChange("vremePocetka", e.target.value)}
                        />
                        <input
                          className="karte-sale-input"
                          type="date"
                          value={novaKartaNovaSesija.datumKraja}
                          min={novaKartaNovaSesija.datumPocetka || minDateString()}
                          onChange={(e) => handleNewKartaNovaSesijaChange("datumKraja", e.target.value)}
                        />
                        <input
                          className="karte-sale-input"
                          type="time"
                          value={novaKartaNovaSesija.vremeKraja}
                          onChange={(e) => handleNewKartaNovaSesijaChange("vremeKraja", e.target.value)}
                        />
                        <button
                          type="button"
                          className="karte-sale-add-btn"
                          onClick={handleAddNewKartaSesija}
                          title="Dodaj sesiju novoj karti"
                        >
                          <FiPlusCircle size={22} />
                        </button>
                      </div>
                    </div>

                    <div className="karte-sale-footer">
                      <div className="karte-broj-opcije">
                        {novaKarta.dostupneKarte !== null && (
                          <input
                            className="karte-sale-input karte-broj-input"
                            type="number"
                            min={1}
                            value={novaKarta.dostupneKarte}
                            onChange={(e) => handleNewKartaBrojKarataChange(e.target.value)}
                            placeholder="Broj karata"
                          />
                        )}
                        <div className="radio-group">
                          <label className="radio-label">
                            <input
                              type="radio"
                              name="tipBrojaKarataNew"
                              checked={novaKarta.dostupneKarte !== null}
                              onChange={() => handleNewKartaTipBrojaKarataChange("ograniceno")}
                            />{" "}
                            Ograničeno
                          </label>
                          <label className="radio-label">
                            <input
                              type="radio"
                              name="tipBrojaKarataNew"
                              checked={novaKarta.dostupneKarte === null}
                              onChange={() => handleNewKartaTipBrojaKarataChange("neograniceno")}
                            />{" "}
                            Neograničeno
                          </label>
                        </div>
                      </div>
                      <button type="button" className="karte-add-btn" onClick={handleAddNewKarta} title="Dodaj novu kartu">
                        <FiPlusCircle size={20} /> Dodaj kartu
                      </button>
                    </div>
                  </div>
                  {kartaError && <div className="karta-error">{kartaError}</div>}
                </>
              )}
            </div>
          ) : (
            /* Sekcija za usluge */
            <>
            <div className="usluge-wrapper card">
              <div className="usluge-header">
                <h3>Usluge dostupne za ovaj događaj</h3>
                <button className="add-service-btn" onClick={()=>setModalOpen(true)} title="Dodaj uslugu">
                  <FiPlusCircle size={20} /> Dodaj uslugu
                </button>
              </div>
              {dogadjaj.usluge && dogadjaj.usluge.length > 0 ? (
  <div className="usluge-list">
    {dogadjaj.usluge
      .filter(usluga => usluga.izabraniPaket && usluga.izabraniPaket.length > 0)
      .map((usluga) => (
        
        <div
          key={usluga.idZaDogadjaj}
          className="usluga-card"
          onClick={() => handleViewServiceDetails(usluga, usluga.idZaDogadjaj)}
        >
          <h4>{usluga.naziv}</h4>
          <p><strong>Opis:</strong> {usluga.opis}</p>
          <p><strong>Lokacija:</strong> {usluga.lokacija}</p>

          {usluga.Kategorije && usluga.Kategorije.length > 0 && (
            <p><strong>Kategorije:</strong> {usluga.Kategorije.join(", ")}</p>
          )}
          {usluga.kategorija && (
            <p><strong>Glavna kategorija:</strong> {usluga.kategorija}</p>
          )}

          {usluga.nizSesija && usluga.nizSesija.length > 0 && (
            <div className="usluga-sub-section">
              <h5><FiCalendar size={15}/> Sesije usluge:</h5>
              {usluga.nizSesija.map((sesija, sesijaIdx) => (
                <div key={sesijaIdx} className="usluga-sesija-item">
                  <span><FiCalendar size={15}/> Datum: {sesija.datum}</span>
                  <span><FiClock size={15}/> Vreme: {sesija.vremePocetno} - {sesija.vremeKrajnje}</span>
                </div>
              ))}
            </div>
          )}

          {usluga.nizCena && usluga.nizCena.length > 0 && (
            <div className="usluga-sub-section">
              <h5><FiDollarSign size={15}/> Opcije cena:</h5>
              {usluga.nizCena.map((cena, cenaIdx) => (
                <div key={cenaIdx} className="usluga-cena-item">
                  <span>{cena.nazivUsluge}: {cena.cenaUsluge} ({cena.nacinNaplacivanja})</span>
                </div>
              ))}
            </div>
          )}

          <div className="usluga-sub-section">
            <h5><FiUsers size={15}/> Izabrani paket:</h5>
            {usluga.izabraniPaket.map((paket, paketIdx) => (
              <div key={paketIdx} className="usluga-cena-item">
                <span>{paket.nazivUsluge}: {paket.cenaUsluge} ({paket.nacinNaplacivanja})</span>
              </div>
            ))}
          </div>
        </div>
      ))}
  </div>
) : (
  <p className="no-services">Nema dostupnih usluga za ovaj događaj.</p>
)}

            </div>
            <div className="usluge-wrapper card">
              <div className="usluge-header">
                <h3>Tvoje usluge za ovaj događaj</h3>
                <button className="add-service-btn" onClick={handleAddServiceClick} title="Dodaj uslugu">
                  <FiPlusCircle size={20} /> Dodaj uslugu
                </button>
              </div>
              {dogadjaj.tvojeUsluge && dogadjaj.tvojeUsluge.length > 0 ? (
                <div className="usluge-list">
                  {dogadjaj.tvojeUsluge.map((usluga) => (
                    <div key={usluga.id } className="usluga-card" onClick={() => handleViewServiceDetails(usluga,usluga.id)}>
                      <h4>{usluga.naziv}</h4>
                      <p><strong>Opis:</strong> {usluga.opis}</p>
                      <p><strong>Kolicina:</strong>{usluga.kolicina}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="no-services">Nema dostupnih usluga za ovaj događaj.</p>
              )}
            </div>
            </>
          )}
        </div>


         {selectedService && (
  <div className="popup-overlay" onClick={() => setSelectedService(null)}>
    <div className="popup-content" onClick={(e) => e.stopPropagation()}>
      <h3>Detalji usluge</h3>
      <p><strong>Naziv:</strong> {selectedService.naziv}</p>
      <p><strong>Opis:</strong> {selectedService.opis}</p>
      <p><strong>Lokacija:</strong> {selectedService.lokacija}</p>

      <div className="popup-section">
        <h4>Paketi</h4>
        {selectedService.izabraniPaket && selectedService.izabraniPaket.length > 0 ? (
          selectedService.izabraniPaket.map((paket, paketIdx) => (
            <div key={paketIdx} className="paket-item">
              <input
  type="checkbox"
  checked={true}
  onChange={() => {
    setConfirmPopup({
      open: true,
      uslugaId: selectedService.idZaDogadjaj,
      paketIndex: paketIdx,
    })}
  }
/>
              <span>{paket.nazivUsluge} - {paket.cenaUsluge} ({paket.nacinNaplacivanja})</span>
            </div>
          ))
        ) : (
          <p>Nema paketa</p>
        )}
      </div>

      <div className="popup-buttons">
        <button onClick={() => setSelectedService(null)} className="btn-cancel">Zatvori</button>
      </div>
    </div>
  </div>
)}




        {/* Popup za dodavanje usluge (Placeholder) */}
        {modalOpen && (
          <>
          <div className="modal-bg" >
          <div className="modal-resurs" >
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
          ):(<div></div>)}
          </div>
          </div>
          </>
        )}
        {confirmPopup.open && (
  <div className="popup-overlay" onClick={() => setConfirmPopup({ open: false, uslugaIndex: null, paketIndex: null })}>
    <div className="popup-content" onClick={(e) => e.stopPropagation()}>
      <h3>Da li ste sigurni?</h3>
      <p>Želite da uklonite ovaj paket.</p>
      <div className="confirm-btn-container">
      <button onClick={confirmRemovePaket} className="confirm-btn confirm-btn-yes">Da</button>
      <button onClick={() => setConfirmPopup({ open: false, uslugaIndex: null, paketIndex: null })} className="confirm-btn confirm-btn-no">
        Ne
      </button>
      </div>
    </div>
  </div>
)}
      </div>
      <Footer />
    </>
  );
}
