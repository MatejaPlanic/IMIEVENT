import React, { useEffect, useState } from "react";
import HederLogovan from "../../komponente/HederLogovan";
import Footer from "../../komponente/Footer";
import { FiPlus } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { useDogadjaj } from "./DogadjajContext";
import "./KreirajDogadjajResursi.css";
import UslugaKartica from "../../komponente/UslugaKartica";
import { v4 as uuidv4 } from "uuid";
import config from "../../config";
export default function KreirajDogadjajResursi() {
  const [dostupneUsluge, setDostupneUsluge] = useState([]);
  const [izabraniPaket, setIzabraniPaketi] = useState([]);
  const [lokalniResursi, setLokalniResursi] = useState([]);
  const [nazivUsluge, setNazivUsluge] = useState("");
  const [opisUsluge, setOpisUsluge] = useState("");
  const [kolicinaUsluge, setKolicinaUsluge] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [KreirajUsluguOpen, setKreirajUsluguOpen] = useState(false);
  const [kreirajPodDogadjajOpen, setKreirajPodDogadjajOpen] = useState(false);
  const [nazivPodDogadjaja, setNazivPodDogadjaja] = useState("");
  const [opisPodDogadjaja, setOpisPodDogadjaja] = useState("");
  const [slikaPodDogadjaja, setSlikaPodDogadjaja] = useState(null);
  const [sesijePodDogadjaja, setSesijePodDogadjaja] = useState([]);
  const [uslugaErr, setUslugaErr] = useState("");

  const [novaSesija, setNovaSesija] = useState({
    pocetanDatum: "",
    pocetnoVreme: "",
    krajnjiDatum: "",
    krajnjeVreme: "",
  });
  const [dostupnaVremenaPocetak, setDostupnaVremenaPocetak] = useState([]);
  const [dostupnaVremenaKraj, setDostupnaVremenaKraj] = useState([]);
  const [podDogadjaji, setPodDogadjaji] = useState([]);
  const [modalResurs, setModalResurs] = useState(null);
  const [podErr, setPodErr] = useState(""); // greška za “Kreiraj poddogađaj”
  const [sesijaErr, setSesijaErr] = useState("");
  const sesijaSpremna = Boolean(
    novaSesija.pocetanDatum &&
      novaSesija.pocetnoVreme &&
      novaSesija.krajnjiDatum &&
      novaSesija.krajnjeVreme
  );
  const navigate = useNavigate();
  const [lokacijaFilter, setLokacijaFilter] = useState();
  const [pretragaFilter, setPretragaFilter] = useState();
  const [kategorijeFilter, setKategorijeFilter] = useState("");
  const [usluga, setUsluga] = useState();
  const [paketi, setPaketi] = useState();
  const [korisnik, setKorisnik] = useState();
  const [recenice, setRecenice] = useState([]);
  const [cenaUsluge, setCenaUsluge] = useState(0);
  const [prikaziDodatuUslugu, setPrikaziDodatuUslugu] = useState(false);
  const [uslugaZaPrikaz, setUslugaZaPrikaz] = useState();
  function izvuciTriRecenice(tekst) {
    if (typeof tekst !== "string") return [];
    return tekst
      .split(".")
      .map((r) => r.trim())
      .filter((r) => r?.length)
      .slice(0, 3);
  }
  const [strana, setStrana] = useState(1);
  useEffect(() => {
    setStrana(1);
  }, [pretragaFilter, kategorijeFilter, lokacijaFilter]);
  const velicinaStrane = 8;
  const [imaJos, setImaJos] = useState(false);
  const {
    dogadjaj,
    updateUsluge,
    updateTvojeUsluge,
    updatePodDogadjaji,
    updateCenaUsluga,
  } = useDogadjaj();

  const gradovi = [
    "Beograd",
    "Novi Sad",
    "Niš",
    "Kragujevac",
    "Subotica",
    "Zrenjanin",
    "Pančevo",
    "Čačak",
    "Novi Pazar",
    "Kraljevo",
    "Smederevo",
    "Leskovac",
    "Užice",
    "Valjevo",
    "Vranje",
    "Šabac",
    "Požarevac",
    "Sombor",
    "Pirot",
    "Zaječar",
    "Drugo",
  ];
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
    "Drugo",
  ];
  const [isChecked, setIsChecked] = useState(false);
  const handleCheckboxChange = () => {
    setIsChecked(!isChecked);
  };
  function handleRemoveLokalnaUsluga(uslugaId) {
    const noviNiz = lokalniResursi.filter((u) => u.id !== uslugaId);
    setLokalniResursi(noviNiz);
    updateTvojeUsluge(noviNiz);
  }
  const fetchFiltered = async () => {
    setImaJos(false);
    try {
      const res = await fetch(`${config.baseURL}/api/VratiParcijalnoUsluge`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          naziv: pretragaFilter,
          lokacija: lokacijaFilter,
          opis: "",
          kategorija: kategorijeFilter,
          strana: strana,
          velicinastrane: velicinaStrane,
        }),
      });

      const data = await res.json();
      setDostupneUsluge(data.usluge);
      setImaJos(data.hasNextPage);
    } catch (err) {}
  };

  // Provera novca bez korišćenja React hook-ova
  async function daLiImaNovca(ukupno) {
    try {
      const res = await fetch(`${config.baseURL}/api/KupiResurse`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ cena: Number(ukupno) }),
      });
      if (res.ok) {
        const text = await res.text();
        return text === "true";
      }
      if (res.status === 400) {
        const msg = await res.text();
        alert(msg || "Nemate dovoljno sredstava u novčaniku.");
        return false;
      }
      if (res.status === 401 || res.status === 403) {
        alert("Sesija je istekla ili niste prijavljeni.");
        return false;
      }
      const errText = await res.text();
      console.error("Greška servera:", errText);
      return false;
    } catch (err) {
      console.error("Greška prilikom provere novca:", err);
      return false;
    }
  }

  // Klik handler: proverava novac i navigira dalje ako je sve u redu
  const handleSacuvajINastavi = async () => {
    const ima = await daLiImaNovca(ukupno);
    if (ima) {
      updateCenaUsluga(ukupno);
      navigate("/kreiraj-dogadjaj-karte");
    } else {
      // Opcionalno: obavesti korisnika da nema dovoljno sredstava
      // alert("Nemate dovoljno sredstava u novčaniku.");
    }
  };
  useEffect(() => {
    const UzmiUsluguIKorisnika = async () => {
      try {
        const resUsluga = await fetch(
          `${config.baseURL}/api/VratiUslugu?id=${modalResurs.id}`
        );
        const dataUsluga = await resUsluga.json();
        setUsluga(dataUsluga);

        const resKorisnik = await fetch(
          `${config.baseURL}/api/VratiKorisnikaUsluga?idKorisnika=${dataUsluga.korisnikId}`
        );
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

  useEffect(() => {
    fetchFiltered();
  }, [pretragaFilter, kategorijeFilter, lokacijaFilter, strana]);

  function handleAddPaket(resurs, paket) {
    setIzabraniPaketi((prev) => {
      const postoji = prev.some((p) => p.id === paket.id);

      if (postoji) {
        return prev.map((p) => (p.id === paket.id ? paket : p));
      }

      return [...prev, paket];
    });
  }

  function handleRemovePaket(resursId, nazivUsluge) {
    setIzabraniPaketi((prev) =>
      prev.filter((p) => !(p.nazivUsluge === nazivUsluge))
    );

    const key = `${resursId}-${nazivUsluge}`;
    setCheckedMap((prev) => {
      const updatedMap = { ...prev };
      delete updatedMap[key];
      return updatedMap;
    });
  }

  const handleRemoveSesija = (idx) => {
    setSesijePodDogadjaja((prev) => prev.filter((_, i) => i !== idx));
  };

  function handleAddResurs(resurs, paketi) {
    const base64slike =
      resurs?.slike && resurs?.slike?.length > 0 ? resurs?.slike : null;

    const usluge = dogadjaj.Usluge || [];

    // Proveri da li usluga već postoji
    const postojiUsluga = usluge.find((u) => u.id === resurs.id);

    let noviNiz;
    if (postojiUsluga) {
      // Ako postoji → zadrži sve isto osim paketa (overwrite)
      noviNiz = usluge.map((u) =>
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

  const resetOwnServiceForm = () => {
    setNazivUsluge("");
    setOpisUsluge("");
    setKolicinaUsluge(1);
    setUslugaErr("");
  };
  const closeOwnServiceModal = () => {
    resetOwnServiceForm();
    setKreirajUsluguOpen(false);
  };

  // RESET + CLOSE: "Kreiraj poddogađaj"
  const resetSubEventForm = () => {
    setNazivPodDogadjaja("");
    setOpisPodDogadjaja("");
    setSlikaPodDogadjaja(null);
    setSesijePodDogadjaja([]);
    setNovaSesija({
      pocetanDatum: "",
      pocetnoVreme: "",
      krajnjiDatum: "",
      krajnjeVreme: "",
    });
    setPodErr("");
    setSesijaErr("");
  };
  const closeSubEventModal = () => {
    resetSubEventForm();
    setKreirajPodDogadjajOpen(false);
  };
  // preview: Poddogađaj
  const [prikaziPodDetalje, setPrikaziPodDetalje] = useState(false);
  const [podZaPrikaz, setPodZaPrikaz] = useState(null);

  // preview: Tvoja usluga
  const [prikaziTvojuUslugu, setPrikaziTvojuUslugu] = useState(false);
  const [tvojaUslugaZaPrikaz, setTvojaUslugaZaPrikaz] = useState(null);
  function handleRemoveResurs(resursId, nazivUsluge) {
    const noviNiz = (dogadjaj?.Usluge || []).filter(
      (r) =>
        !(
          r.id === resursId &&
          r.izabraniPaket &&
          r.izabraniPaket.id === nazivUsluge
        )
    );
    updateUsluge(noviNiz);

    const key = `${resursId}-${nazivUsluge}`;
    setCheckedMap((prev) => {
      const updatedMap = { ...prev };
      delete updatedMap[key]; // skloni checkbox stanje za ovu kombinaciju
      return updatedMap;
    });
  }
  function handleAddPodDogadjaj() {
    setPodErr("");

    if (!nazivPodDogadjaja.trim()) {
      setPodErr("Unesite naziv poddogađaja.");
      return;
    }
    if (sesijePodDogadjaja.length === 0) {
      setPodErr("Dodajte barem jednu sesiju poddogađaja.");
      return;
    }

    const noviPodDogadjaj = {
      id: uuidv4(),
      naziv: nazivPodDogadjaja.trim(),
      opis: (opisPodDogadjaja || "").trim(),
      slika: slikaPodDogadjaja,
      sesije: sesijePodDogadjaja,
    };

    const next = [...podDogadjaji, noviPodDogadjaj];
    setPodDogadjaji(next);
    updatePodDogadjaji(next);

    // reset
    setKreirajPodDogadjajOpen(false);
    setNazivPodDogadjaja("");
    setOpisPodDogadjaja("");
    setSlikaPodDogadjaja(null);
    setSesijePodDogadjaja([]);
    setPodErr("");
    setSesijaErr("");
  }

  function handleRemovePodDogadjaj(id) {
    const noviPodDogadjaji = podDogadjaji.filter((p) => p.id !== id);
    setPodDogadjaji(noviPodDogadjaji);
    updatePodDogadjaji(noviPodDogadjaji);
  }

  const handleAddSesija = () => {
    setSesijaErr("");
    // hard-stop ako nisu sva polja
    if (!sesijaSpremna) {
      setSesijaErr(
        "Popunite sva polja za sesiju (početni datum/vreme i krajnji datum/vreme)."
      );
      return;
    }

    // (po želji) dodatne domenske validacije – npr. da kraj nije pre početka
    const start = new Date(
      `${novaSesija.pocetanDatum}T${novaSesija.pocetnoVreme}:00`
    );
    const end = new Date(
      `${novaSesija.krajnjiDatum}T${novaSesija.krajnjeVreme}:00`
    );
    if (end < start) {
      setSesijaErr("Krajnje vreme ne može biti pre početnog vremena.");
      return;
    }

    setSesijePodDogadjaja((prev) => [...prev, novaSesija]);
    setNovaSesija({
      pocetanDatum: "",
      pocetnoVreme: "",
      krajnjiDatum: "",
      krajnjeVreme: "",
    });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSlikaPodDogadjaja(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const [ukupno, setUkupno] = useState(0);

  useEffect(() => {
    let novoUkupno = 0;
    for (const usluga of dogadjaj?.Usluge || []) {
      if (usluga?.izabraniPaket)
        for (const paket of usluga.izabraniPaket) {
          if (paket.cenaUsluge != null) {
            novoUkupno += paket.cenaUsluge;
          }
        }
    }

    setUkupno(novoUkupno);
  }, [dogadjaj.Usluge]);
  useEffect(() => {
    const generisiVremena = (startSati, startMinuti, endSati, endMinuti) => {
      let vremena = [];
      let currentTime = new Date();
      currentTime.setHours(startSati, startMinuti, 0, 0);

      const endTime = new Date();
      endTime.setHours(endSati, endMinuti, 0, 0);

      if (currentTime > endTime) {
        return [];
      }

      while (currentTime <= endTime) {
        vremena.push(
          currentTime.toLocaleTimeString("sr-RS", {
            hour: "2-digit",
            minute: "2-digit",
          })
        );
        currentTime.setMinutes(currentTime.getMinutes() + 15);
      }
      return vremena;
    };

    const pocetniDatumGlavnog =
      dogadjaj?.Sesije?.length > 0 ? dogadjaj.Sesije[0].DatumPocetka : null;
    const krajnjiDatumGlavnog =
      dogadjaj?.Sesije?.length > 0
        ? dogadjaj.Sesije[dogadjaj.Sesije.length - 1].DatumKraja
        : null;
    const prviDatumGlavnogObj = dogadjaj?.Sesije?.find(
      (s) => s.DatumPocetka === pocetniDatumGlavnog
    );
    const poslednjiDatumGlavnogObj = dogadjaj?.Sesije?.find(
      (s) => s.DatumKraja === krajnjiDatumGlavnog
    );

    if (novaSesija.pocetanDatum) {
      let pocetnoVremeStart, pocetnoVremeEnd;
      if (novaSesija.pocetanDatum === pocetniDatumGlavnog) {
        pocetnoVremeStart = prviDatumGlavnogObj.VremePocetka.substring(0, 5);
        pocetnoVremeEnd = "23:59";
      } else if (novaSesija.pocetanDatum === krajnjiDatumGlavnog) {
        pocetnoVremeStart = "00:00";
        pocetnoVremeEnd = poslednjiDatumGlavnogObj.VremeKraja.substring(0, 5);
      } else {
        pocetnoVremeStart = "00:00";
        pocetnoVremeEnd = "23:59";
      }
      const [startSati, startMinuti] = pocetnoVremeStart.split(":").map(Number);
      const [endSati, endMinuti] = pocetnoVremeEnd.split(":").map(Number);
      setDostupnaVremenaPocetak(
        generisiVremena(startSati, startMinuti, endSati, endMinuti)
      );
    } else {
      setDostupnaVremenaPocetak([]);
    }

    if (novaSesija.krajnjiDatum && novaSesija.pocetnoVreme) {
      let krajnjeVremeStart, krajnjeVremeEnd;
      const pocetniDatum = new Date(novaSesija.pocetanDatum);
      const krajnjiDatum = new Date(novaSesija.krajnjiDatum);

      if (pocetniDatum.getTime() === krajnjiDatum.getTime()) {
        krajnjeVremeStart = novaSesija.pocetnoVreme;
        krajnjeVremeEnd =
          novaSesija.pocetanDatum === krajnjiDatumGlavnog
            ? poslednjiDatumGlavnogObj.VremeKraja.substring(0, 5)
            : "23:59";
      } else {
        krajnjeVremeStart = "00:00";
        krajnjeVremeEnd =
          novaSesija.krajnjiDatum === krajnjiDatumGlavnog
            ? poslednjiDatumGlavnogObj.VremeKraja.substring(0, 5)
            : "23:59";
      }

      const [startSati, startMinuti] = krajnjeVremeStart.split(":").map(Number);
      const [endSati, endMinuti] = krajnjeVremeEnd.split(":").map(Number);
      setDostupnaVremenaKraj(
        generisiVremena(startSati, startMinuti, endSati, endMinuti)
      );
    } else {
      setDostupnaVremenaKraj([]);
    }
  }, [
    novaSesija.pocetanDatum,
    novaSesija.krajnjiDatum,
    novaSesija.pocetnoVreme,
    dogadjaj.Sesije,
  ]);

  const sviDatumiGlavnogDogadjaja = (dogadjaj?.Sesije || []).flatMap(
    (sesija) => {
      const datumi = [];
      let currentDate = new Date(sesija.DatumPocetka);
      const endDate = new Date(sesija.DatumKraja);
      while (currentDate <= endDate) {
        datumi.push(currentDate.toISOString().substring(0, 10));
        currentDate.setDate(currentDate.getDate() + 1);
      }
      return datumi;
    }
  );

  const jedinstveniDatumi = [...new Set(sviDatumiGlavnogDogadjaja)].sort();

  const [checkedMap, setCheckedMap] = useState({});
  return (
    <div className="app-root">
      <div className="kreirajdogadjaj-page">
        <HederLogovan />
        <div className="kreirajdogadjaj-bg">
          <div className="kreirajdogadjaj-content">
            <div className="kreirajdogadjaj-title-row">
              <button
                className="kreirajdogadjaj-back"
                onClick={() => navigate(-1)}
              >
                &larr;
              </button>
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
              <h2>Dodajte već napravljen resurs</h2>
              <div
                className="resurs-kartica dodaj"
                onClick={() => setModalOpen(true)}
              >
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
                    onClick={() => {
                      setUslugaZaPrikaz(r);
                      setPrikaziDodatuUslugu(true);
                    }}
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
                      <span className="resurs-paket">
                        Pogledajte dodate pakete
                      </span>
                    </div>
                    <button
                      className="ukloni-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemoveResurs(r.id, r.izabraniPaket?.id);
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
              <h2>Dodajte vaš resurs</h2>
              <div
                className="resurs-kartica dodaj"
                onClick={() => setKreirajUsluguOpen(true)}
              >
                <div className="resurs-dodaj-ikonica">
                  <FiPlus size={34} />
                </div>
                <div className="resurs-dodaj-tekst">Dodaj svoju uslugu</div>
              </div>

              <div className="izabrani-resursi-lista">
                {dogadjaj.TvojeUsluge.length === 0 ? (
                  <div className="prazno-resursi">Niste dodali uslugu.</div>
                ) : (
                  dogadjaj.TvojeUsluge.map((usluga, idx) => (
                    <div
                      key={usluga.id}
                      className="resurs-kartica small"
                      onClick={() => {
                        setTvojaUslugaZaPrikaz(usluga);
                        setPrikaziTvojuUslugu(true);
                      }}
                    >
                      <div className="resurs-info">
                        <span className="resurs-naziv">{usluga.Naziv}</span>
                        <span className="resurs-paket">{usluga.Opis}</span>
                        <span className="resurs-cena">
                          Količina: {usluga.Kolicina}
                        </span>
                      </div>
                      <button
                        className="ukloni-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveLokalnaUsluga(usluga.id);
                        }}
                      >
                        x
                      </button>
                    </div>
                  ))
                )}

                {(dogadjaj.TvojeUsluge || []).map((r, idx) => (
                  <div />
                ))}
              </div>
              <hr className="sekcija-linija" />
            </div>
            {/* NOVI ODELJAK ZA PODDOGAĐAJE  */}
            <div className="resursi-odabir-wrap">
              <h2>Kreirajte poddogađaj</h2>
              <div
                className="resurs-kartica dodaj"
                onClick={() => setKreirajPodDogadjajOpen(true)}
              >
                <div className="resurs-dodaj-ikonica">
                  <FiPlus size={34} />
                </div>
                <div className="resurs-dodaj-tekst">Kreiraj poddogađaj</div>
              </div>
              <div className="izabrani-resursi-lista">
                {(dogadjaj.PodDogadjaji || []).length === 0 ? (
                  <div className="prazno-resursi">Niste dodali poddogađaj.</div>
                ) : (
                  (dogadjaj.PodDogadjaji || []).map((pod) => (
                    <div
                      key={pod.id}
                      className="resurs-kartica small"
                      onClick={() => {
                        setPodZaPrikaz(pod);
                        setPrikaziPodDetalje(true);
                      }}
                    >
                      {pod.slika && (
                        <img
                          src={pod.slika}
                          alt={pod.naziv}
                          className="resurs-slika"
                        />
                      )}
                      <div className="resurs-info">
                        <span className="resurs-naziv">{pod.naziv}</span>
                      </div>
                      <button
                        className="ukloni-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemovePodDogadjaj(pod.id);
                        }}
                      >
                        x
                      </button>
                    </div>
                  ))
                )}
              </div>
              <hr className="sekcija-linija" />
            </div>

            <div className="form-btn-row right">
              <button
                type="button"
                className="submit-btn big"
                onClick={handleSacuvajINastavi}
              >
                Sačuvaj i nastavi
              </button>
            </div>
          </div>
        </div>
        <Footer />
      </div>

      {modalOpen && (
        <div
          className="modal-bg"
          onClick={() => {
            setModalOpen(false);
            setModalResurs(null);
          }}
        >
          <div className="modal-resurs" onClick={(e) => e.stopPropagation()}>
            {!modalResurs ? (
              <>
                <h2>Izaberi resurs</h2>
                <div className="filteriUslugaIzbor">
                  <input
                    type="text"
                    placeholder="Uneti Naziv Usluge"
                    onChange={(e) => setPretragaFilter(e.target.value)}
                  />
                  <select
                    name="lokacija"
                    value={lokacijaFilter || ""}
                    onChange={(e) => setLokacijaFilter(e.target.value)}
                    required
                  >
                    <option value="">Bez filtera</option>
                    {gradovi.map((grad) => (
                      <option value={grad} key={grad}>
                        {grad}
                      </option>
                    ))}
                  </select>
                  <select
                    value={kategorijeFilter}
                    onChange={(e) => setKategorijeFilter(e.target.value)}
                  >
                    <option value="">Bez filtera</option>
                    {sveKategorije.map((kat, i) => (
                      <option key={i} value={kat}>
                        {kat}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="modal-resurs-lista">
                  {dostupneUsluge.map((resurs) => {
                    return (
                      <div
                        className="karticaklik"
                        onClick={() => {
                          setModalResurs(resurs);
                        }}
                      >
                        <UslugaKartica
                          key={resurs.id}
                          usluga={resurs}
                          izgled={"Izbor"}
                          DodajResurs={true}
                        />
                      </div>
                    );
                  })}
                  {dostupneUsluge?.length === 0 && (
                    <div className="modal-resurs-item prazno">
                      Nema resursa za izbor.
                    </div>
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
                      <div
                        key={key}
                        className={`paket-karticaa ${
                          isChecked ? "selected" : ""
                        }`}
                      >
                        <div className="paket-levo">
                          <b>{paket.nazivUsluge}</b>
                          <div className="paket-nacin">
                            {paket.nacinNaplacivanja}
                          </div>
                        </div>
                        <div className="paket-desno">
                          {paket.cenaUsluge} RSD
                        </div>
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
                              [key]: !isChecked,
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
        <div className="modal-bg" onClick={closeOwnServiceModal}>
          <div className="sub-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="sub-modal-header">
              <h2>Dodaj svoju uslugu</h2>
              <button
                className="btn-ghost"
                onClick={() => setKreirajUsluguOpen(false)}
              >
                ✕
              </button>
            </div>

            <div className="sub-modal-body">
              {/* Naziv */}
              <div className="sub-section">
                <label className="sub-label">
                  Naziv usluge <span className="req">*</span>
                </label>
                <input
                  className="sub-input"
                  type="text"
                  value={nazivUsluge ?? ""}
                  onChange={(e) => {
                    setNazivUsluge(e.target.value);
                    setUslugaErr("");
                  }}
                  placeholder="Unesite naziv"
                  required
                />
              </div>

              {/* Opis */}
              <div className="sub-section">
                <label className="sub-label">Opis</label>
                <textarea
                  className="sub-input"
                  value={opisUsluge}
                  onChange={(e) => setOpisUsluge(e.target.value)}
                  placeholder="Unesite opis (opciono)"
                />
              </div>

              {/* Količina */}
              <div className="sub-section">
                <label className="sub-label">
                  Količina <span className="req">*</span>
                </label>
                <input
                  className="sub-input"
                  type="number"
                  value={kolicinaUsluge}
                  onChange={(e) =>
                    setKolicinaUsluge(parseInt(e.target.value || "1", 10))
                  }
                  min={1}
                  required
                />
              </div>

              {/* Greška */}
              {uslugaErr && <div className="sub-error mt">{uslugaErr}</div>}
            </div>

            <div className="sub-modal-footer">
              <button
                className="btn-primary"
                onClick={() => {
                  if (!nazivUsluge.trim()) {
                    setUslugaErr("Unesite naziv usluge.");
                    return;
                  }
                  const novaUsluga = {
                    id: Date.now().toString(),
                    Naziv: nazivUsluge.trim(),
                    Opis: (opisUsluge || "").trim(),
                    Kolicina: kolicinaUsluge,
                  };
                  setLokalniResursi((prev) => [...prev, novaUsluga]);
                  handleAddTvojaUsluga(novaUsluga);

                  setNazivUsluge("");
                  setOpisUsluge("");
                  setKolicinaUsluge(1);
                  setKreirajUsluguOpen(false);
                  setUslugaErr("");
                }}
              >
                Dodaj uslugu
              </button>
              <button
                className="btn-ghost"
                onClick={() => setKreirajUsluguOpen(false)}
              >
                Otkaži
              </button>
            </div>
          </div>
        </div>
      )}

      {/* NOVI MODAL ZA PODDOGAĐAJE */}
      {kreirajPodDogadjajOpen && (
        <div className="modal-bg" onClick={closeSubEventModal}>
          <div className="sub-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="sub-modal-header">
              <h2>Kreiraj poddogađaj</h2>
              <button
                className="btn-ghost"
                onClick={() => setKreirajPodDogadjajOpen(false)}
              >
                ✕
              </button>
            </div>

            <div className="sub-modal-body">
              {/* Naziv / opis / slika */}
              <div className="sub-section">
                <label className="sub-label">
                  Naziv <span className="req">*</span>
                </label>
                <input
                  className="sub-input"
                  type="text"
                  value={nazivPodDogadjaja}
                  onChange={(e) => {
                    setNazivPodDogadjaja(e.target.value);
                    setPodErr("");
                  }}
                  placeholder="Unesite naziv poddogađaja"
                />
              </div>

              <div className="sub-section">
                <label className="sub-label">Opis</label>
                <textarea
                  className="sub-input"
                  value={opisPodDogadjaja}
                  onChange={(e) => setOpisPodDogadjaja(e.target.value)}
                  placeholder="(Opcionalno) Dodajte kratak opis"
                />
              </div>

              <div className="sub-section">
                <label className="sub-label">Slika</label>
                <input
                  className="sub-input"
                  type="file"
                  onChange={handleImageChange}
                />
              </div>

              {/* Sesije */}
              <div className="sub-section">
                <div className="sub-row space-between">
                  <h3>Sesije poddogađaja</h3>
                  {sesijaErr && <div className="sub-error">{sesijaErr}</div>}
                </div>

                {/* postojeće sesije */}
                <div className="sub-chips">
                  {sesijePodDogadjaja.map((sesija, index) => (
                    <div key={index} className="sub-chip">
                      <span>
                        {sesija.pocetanDatum} {sesija.pocetnoVreme} —{" "}
                        {sesija.krajnjiDatum} {sesija.krajnjeVreme}
                      </span>
                      <button
                        type="button"
                        className="sub-chip-remove"
                        title="Ukloni sesiju"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleRemoveSesija(index);
                        }}
                        aria-label="Ukloni sesiju"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                  {sesijePodDogadjaja.length === 0 && (
                    <div className="sub-muted">Još uvek nema sesija.</div>
                  )}
                </div>

                {/* forma za dodavanje sesije */}
                <div className="sub-grid-4">
                  <div>
                    <label className="sub-label small">Početni datum</label>
                    <select
                      className="sub-input"
                      value={novaSesija.pocetanDatum}
                      onChange={(e) => {
                        setNovaSesija({
                          ...novaSesija,
                          pocetanDatum: e.target.value,
                          pocetnoVreme: "",
                          krajnjiDatum: "",
                          krajnjeVreme: "",
                        });
                        setSesijaErr("");
                      }}
                    >
                      <option value="">Izaberi</option>
                      {jedinstveniDatumi.map((d, i) => (
                        <option key={i} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="sub-label small">Početno vreme</label>
                    <select
                      className="sub-input"
                      value={novaSesija.pocetnoVreme}
                      onChange={(e) => {
                        setNovaSesija({
                          ...novaSesija,
                          pocetnoVreme: e.target.value,
                          krajnjeVreme: "",
                        });
                        setSesijaErr("");
                      }}
                      disabled={!novaSesija.pocetanDatum}
                    >
                      <option value="">Izaberi</option>
                      {dostupnaVremenaPocetak.map((v) => (
                        <option key={v} value={v}>
                          {v}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="sub-label small">Krajnji datum</label>
                    <select
                      className="sub-input"
                      value={novaSesija.krajnjiDatum}
                      onChange={(e) => {
                        setNovaSesija({
                          ...novaSesija,
                          krajnjiDatum: e.target.value,
                          krajnjeVreme: "",
                        });
                        setSesijaErr("");
                      }}
                      disabled={!novaSesija.pocetanDatum}
                    >
                      <option value="">Izaberi</option>
                      {jedinstveniDatumi
                        .filter((d) => d >= novaSesija.pocetanDatum)
                        .map((d, i) => (
                          <option key={i} value={d}>
                            {d}
                          </option>
                        ))}
                    </select>
                  </div>
                  <div>
                    <label className="sub-label small">Krajnje vreme</label>
                    <select
                      className="sub-input"
                      value={novaSesija.krajnjeVreme}
                      onChange={(e) => {
                        setNovaSesija({
                          ...novaSesija,
                          krajnjeVreme: e.target.value,
                        });
                        setSesijaErr("");
                      }}
                      disabled={
                        !novaSesija.krajnjiDatum || !novaSesija.pocetnoVreme
                      }
                    >
                      <option value="">Izaberi</option>
                      {dostupnaVremenaKraj.map((v) => (
                        <option key={v} value={v}>
                          {v}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="sub-row end">
                  <button
                    className="btn-primary"
                    onClick={handleAddSesija}
                    disabled={!sesijaSpremna}
                    title={
                      !sesijaSpremna
                        ? "Popunite sva polja za sesiju"
                        : "Dodaj sesiju"
                    }
                    style={{ marginTop: 10 }}
                  >
                    + Dodaj sesiju
                  </button>
                </div>
              </div>

              {/* globalni error za poddogađaj */}
              {podErr && <div className="sub-error mt">{podErr}</div>}
            </div>

            <div className="sub-modal-footer">
              <button className="btn-primary" onClick={handleAddPodDogadjaj}>
                Kreiraj poddogađaj
              </button>
              <button
                className="btn-ghost"
                onClick={() => setKreirajPodDogadjajOpen(false)}
              >
                Otkaži
              </button>
            </div>
          </div>
        </div>
      )}

      {prikaziDodatuUslugu && uslugaZaPrikaz && (
        <div className="modal-bg" onClick={() => setPrikaziDodatuUslugu(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>{uslugaZaPrikaz.naziv}</h2>
            <img
              src={
                uslugaZaPrikaz.slike == null || uslugaZaPrikaz.slike.length == 0
                  ? ""
                  : `data:image/jpeg;base64,${uslugaZaPrikaz.slike[0]}`
              }
              alt="Usluga"
              style={{
                width: "100%",
                maxHeight: 300,
                objectFit: "cover",
                borderRadius: 10,
              }}
            />
            <p>
              <b>Lokacija:</b> {uslugaZaPrikaz.lokacija}
            </p>
            {uslugaZaPrikaz.opis && (
              <p>
                <b>Opis:</b> {uslugaZaPrikaz.opis}
              </p>
            )}
            <div className="paketiUsluge">
              {uslugaZaPrikaz.izabraniPaket &&
                uslugaZaPrikaz?.izabraniPaket?.map((paket) => (
                  <div className="paketic">
                    <p>
                      <b>Paket:</b> {paket.nazivUsluge}
                    </p>
                    <p>
                      <b>Cena:</b> {paket.cenaUsluge} RSD
                    </p>
                    <p>
                      <b>Način naplate:</b> {paket.nacinNaplacivanja}
                    </p>
                  </div>
                ))}
            </div>
            <button
              onClick={() => setPrikaziDodatuUslugu(false)}
              style={{ marginTop: 15 }}
            >
              Zatvori
            </button>
          </div>
        </div>
      )}

      {prikaziTvojuUslugu && tvojaUslugaZaPrikaz && (
        <div className="modal-bg" onClick={() => setPrikaziTvojuUslugu(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>{tvojaUslugaZaPrikaz.Naziv}</h2>

            {tvojaUslugaZaPrikaz.Opis && (
              <p style={{ marginTop: 8 }}>
                <b>Opis:</b> {tvojaUslugaZaPrikaz.Opis}
              </p>
            )}
            <p style={{ marginTop: 4 }}>
              <b>Količina:</b> {tvojaUslugaZaPrikaz.Kolicina}
            </p>

            <button
              onClick={() => setPrikaziTvojuUslugu(false)}
              style={{ marginTop: 15 }}
            >
              Zatvori
            </button>
          </div>
        </div>
      )}
      {prikaziPodDetalje && podZaPrikaz && (
        <div className="modal-bg" onClick={() => setPrikaziPodDetalje(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>{podZaPrikaz.naziv}</h2>

            {podZaPrikaz.slika && (
              <img
                src={podZaPrikaz.slika}
                alt={podZaPrikaz.naziv}
                style={{
                  width: "100%",
                  maxHeight: 300,
                  objectFit: "cover",
                  borderRadius: 10,
                  marginTop: 8,
                }}
              />
            )}

            {podZaPrikaz.opis && (
              <p style={{ marginTop: 8 }}>
                <b>Opis:</b> {podZaPrikaz.opis}
              </p>
            )}

            {Array.isArray(podZaPrikaz.sesije) &&
              podZaPrikaz.sesije.length > 0 && (
                <div style={{ marginTop: 10 }}>
                  <b>Sesije:</b>
                  <ul className="sesije-list">
                    {podZaPrikaz.sesije.map((s, i) => (
                      <li key={i} className="sesija-item">
                        {s.pocetanDatum} {s.pocetnoVreme} – {s.krajnjiDatum}{" "}
                        {s.krajnjeVreme}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

            <button
              onClick={() => setPrikaziPodDetalje(false)}
              style={{ marginTop: 15 }}
            >
              Zatvori
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
