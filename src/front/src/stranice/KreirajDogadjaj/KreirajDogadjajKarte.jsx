import React, { useState, useEffect, useMemo } from "react";
import HederLogovan from "../../komponente/HederLogovan";
import Footer from "../../komponente/Footer";
import { IoTicketOutline } from "react-icons/io5";
import { FiPlusCircle, FiTrash2 } from "react-icons/fi";
import free from "./FreeIcon.png";
import { useNavigate } from "react-router-dom";
import { useDogadjaj } from "./DogadjajContext";
import "./KreirajDogadjajKarte.css";
import KreiranaKarta from "../../komponente/KreiranaKarta";
import ServicesPopup from "./ServicesPopup"; // New component for the popup
import config from "../../config";
function pad(n) {
  return n < 10 ? "0" + n : n;
}

function minDateString() {
  const today = new Date();
  return today.toISOString().slice(0, 10);
}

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

export default function KreirajDogadjajKarte() {
  const { dogadjaj, updateField } = useDogadjaj();
  const navigate = useNavigate();
  const [uslugaPopup, setUslugaPopup] = useState(false);
  const [tipCene, setTipCene] = useState("placena");
  const [saveError, setSaveError] = useState("");
  const [tipKarte, setTipKarte] = useState(
    dogadjaj.Karte && dogadjaj.Karte.length > 0 && dogadjaj.Karte[0].besplatna
      ? "besplatna"
      : "placena"
  );
  const [karte, setKarte] = useState(dogadjaj.Karte || []);
  const [novaKarta, setNovaKarta] = useState({
    naziv: "",
    cena: "",
    dostupneKarte: "",
    tipBrojaKarata: "ograniceno",
    sesije: [],
    usluge: [], // New state for services associated with the new ticket
  });

  const [novaSesija, setNovaSesija] = useState({
    datumPocetka: "",
    datumKraja: "",
    vremePocetka: "",
    vremeKraja: "",
  });
  const [sesijaError, setSesijaError] = useState("");
  // DODATO: Stanje za greške pri kreiranju karte
  const [kartaError, setKartaError] = useState("");
  const [dostupnaVremenaPocetak, setDostupnaVremenaPocetak] = useState([]);
  const [dostupnaVremenaKraj, setDostupnaVremenaKraj] = useState([]);

  const {
    pocetniDatumGlavnog,
    krajnjiDatumGlavnog,
    prviDatumGlavnogObj,
    poslednjiDatumGlavnogObj,
  } = useMemo(() => {
    if (!dogadjaj.Sesije || dogadjaj.Sesije.length === 0) {
      return {
        pocetniDatumGlavnog: null,
        krajnjiDatumGlavnog: null,
        prviDatumGlavnogObj: null,
        poslednjiDatumGlavnogObj: null,
      };
    }
    const pocetniDatumGlavnog = dogadjaj.Sesije[0].DatumPocetka;
    const krajnjiDatumGlavnog =
      dogadjaj.Sesije[dogadjaj.Sesije.length - 1].DatumKraja;
    const prviDatumGlavnogObj = dogadjaj.Sesije.find(
      (s) => s.DatumPocetka === pocetniDatumGlavnog
    );
    const poslednjiDatumGlavnogObj = dogadjaj.Sesije.find(
      (s) => s.DatumKraja === krajnjiDatumGlavnog
    );
    return {
      pocetniDatumGlavnog,
      krajnjiDatumGlavnog,
      prviDatumGlavnogObj,
      poslednjiDatumGlavnogObj,
    };
  }, [dogadjaj.Sesije]);

  useEffect(() => {
    if (tipKarte === "placena") {
      let pocetnoVremeStart, pocetnoVremeEnd;
      if (novaSesija.datumPocetka === pocetniDatumGlavnog) {
        pocetnoVremeStart = prviDatumGlavnogObj?.VremePocetka?.substring(0, 5);
        pocetnoVremeEnd = "23:59";
      } else if (novaSesija.datumPocetka === krajnjiDatumGlavnog) {
        pocetnoVremeStart = "00:00";
        pocetnoVremeEnd = poslednjiDatumGlavnogObj?.VremeKraja?.substring(0, 5);
      } else {
        pocetnoVremeStart = "00:00";
        pocetnoVremeEnd = "23:59";
      }

      const [startSati, startMinuti] = pocetnoVremeStart
        ?.split(":")
        .map(Number);
      const [endSati, endMinuti] = pocetnoVremeEnd?.split(":").map(Number);
      setDostupnaVremenaPocetak(
        generisiVremena(startSati, startMinuti, endSati, endMinuti)
      );

      if (novaSesija.datumKraja && novaSesija.vremePocetka) {
        let krajnjeVremeStart, krajnjeVremeEnd;
        const pocetniDatum = new Date(novaSesija.datumPocetka);
        const krajnjiDatum = new Date(novaSesija.datumKraja);

        if (pocetniDatum.getTime() === krajnjiDatum.getTime()) {
          krajnjeVremeStart = novaSesija.vremePocetka;
          krajnjeVremeEnd =
            novaSesija.datumKraja === krajnjiDatumGlavnog
              ? poslednjiDatumGlavnogObj?.VremeKraja?.substring(0, 5)
              : "23:59";
        } else {
          krajnjeVremeStart = "00:00";
          krajnjeVremeEnd =
            novaSesija.datumKraja === krajnjiDatumGlavnog
              ? poslednjiDatumGlavnogObj?.VremeKraja?.substring(0, 5)
              : "23:59";
        }

        const [krajStartSati, krajStartMinuti] = krajnjeVremeStart
          ?.split(":")
          .map(Number);
        const [krajEndSati, krajEndMinuti] = krajnjeVremeEnd
          ?.split(":")
          .map(Number);
        setDostupnaVremenaKraj(
          generisiVremena(
            krajStartSati,
            krajStartMinuti,
            krajEndSati,
            krajEndMinuti
          )
        );
      } else {
        setDostupnaVremenaKraj([]);
      }
    }
  }, [
    novaSesija.datumPocetka,
    novaSesija.datumKraja,
    novaSesija.vremePocetka,
    dogadjaj.Sesije,
    tipKarte,
    pocetniDatumGlavnog,
    krajnjiDatumGlavnog,
    prviDatumGlavnogObj,
    poslednjiDatumGlavnogObj,
  ]);
  const trimLower = (s) => (s || "").trim().toLowerCase();
  const toNum = (v) => Number(v ?? 0);

  const keySesija = (s) =>
    [
      (s.datumPocetka || "").slice(0, 10),
      (s.vremePocetka || "").slice(0, 5),
      (s.datumKraja || "").slice(0, 10),
      (s.vremeKraja || "").slice(0, 5),
    ].join("|");

  // upoređujemo kao skup ključeva da redosled u nizu ne pravi razliku
  const sesijeIdenticne = (a = [], b = []) => {
    if (a.length !== b.length) return false;
    const A = new Set(a.map(keySesija));
    for (const k of b.map(keySesija)) if (!A.has(k)) return false;
    return true;
  };
  // Funkcije za manipulaciju kartama i sesijama
  async function handleAddSesija() {
    setSesijaError("");
    const { datumPocetka, vremePocetka, datumKraja, vremeKraja } = novaSesija;

    if (!datumPocetka || !vremePocetka || !datumKraja || !vremeKraja) {
      setSesijaError("Unesite datume i vremena.");
      return;
    }

    // Validacija da li je sesija u okviru događaja
    if (
      datumPocetka < pocetniDatumGlavnog ||
      datumKraja > krajnjiDatumGlavnog
    ) {
      setSesijaError("Sesija mora biti unutar datuma trajanja događaja.");
      return;
    }

    if (
      datumPocetka === pocetniDatumGlavnog &&
      vremePocetka < prviDatumGlavnogObj.VremePocetka.substring(0, 5)
    ) {
      setSesijaError(
        "Početno vreme sesije ne može biti pre početnog vremena događaja."
      );
      return;
    }

    if (
      datumKraja === krajnjiDatumGlavnog &&
      vremeKraja > poslednjiDatumGlavnogObj.VremeKraja.substring(0, 5)
    ) {
      setSesijaError(
        "Krajnje vreme sesije ne može biti posle krajnjeg vremena događaja."
      );
      return;
    }

    try {
      const response = await fetch(`${config.baseURL}/api/ProveriDatum`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          datumPocetka,
          vremePocetka,
          datumKraja: datumKraja || datumPocetka,
          vremeKraja: vremeKraja || "23:59",
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.isValid) {
        setSesijaError(result.poruka || "Greška pri validaciji sesije.");
        return;
      }

      setNovaKarta((k) => ({
        ...k,
        sesije: [
          ...(k.sesije || []),
          {
            datumPocetka: result.sesija.datumPocetka.split("T")[0],
            vremePocetka: result.sesija.vremePocetka,
            datumKraja: result.sesija.datumKraja.split("T")[0],
            vremeKraja: result.sesija.vremeKraja,
          },
        ],
      }));

      setNovaSesija({
        datumPocetka: "",
        datumKraja: "",
        vremePocetka: "",
        vremeKraja: "",
      });
    } catch (err) {
      console.error(err);
      setSesijaError("Greška u komunikaciji sa serverom.");
    }
  }
  useEffect(() => {
    if (tipKarte === "placena") {
      updateField("Karte", karte);
    } else {
      updateField("Karte", [{ besplatna: true }]);
    }
  }, [karte, tipKarte]);
  function handleRemoveSesija(idx) {
    setNovaKarta((k) => ({
      ...k,
      sesije: k.sesije.filter((_, i) => i !== idx),
    }));
  }

  function handleAddKarta(e) {
    e.preventDefault();

    // PROVERA SVIH POLJA
    setKartaError(""); // Resetuj grešku

    if (!novaKarta.naziv.trim()) {
      setKartaError("Morate popuniti sve obavezne podatke za kartu.");
      return;
    }
    if (tipCene === "placena" && (!novaKarta.cena || novaKarta.cena <= 0)) {
      setKartaError("Morate uneti cenu veću od 0 za plaćenu kartu.");
      return;
    }
    if (
      novaKarta.tipBrojaKarata === "ograniceno" &&
      (!novaKarta.dostupneKarte || novaKarta.dostupneKarte <= 0)
    ) {
      setKartaError("Morate uneti broj dostupnih karata veći od 0.");
      return;
    }
    if (!novaKarta.sesije || novaKarta.sesije.length === 0) {
      setKartaError("Morate dodati barem jednu sesiju za kartu.");
      return;
    }

    if (tipCene === "placena") {
      const nazivNew = trimLower(novaKarta.naziv);
      const cenaNew = toNum(novaKarta.cena);

      const duplikat = (karte || []).some((k) => {
        if (k?.besplatna) return false; // ignorišemo besplatne
        const nazivOld = trimLower(k.naziv);
        const cenaOld = toNum(k.cena);
        return (
          nazivOld === nazivNew &&
          cenaOld === cenaNew &&
          sesijeIdenticne(k.sesije || [], novaKarta.sesije || [])
        );
      });

      if (duplikat) {
        setKartaError(
          "Postoji već plaćena karta sa istim nazivom, cenom i identičnim terminima (datum/vreme)."
        );
        return;
      }
    }

    const brojKarata =
      novaKarta.tipBrojaKarata === "neograniceno"
        ? null
        : novaKarta.dostupneKarte;

    setKarte((prev) => [
      ...prev,
      {
        naziv: novaKarta.naziv,
        cena: tipCene === "placena" ? novaKarta.cena : "0",
        besplatna: tipCene === "besplatna",
        dostupneKarte: brojKarata,
        sesije: novaKarta.sesije,
        usluge: novaKarta.usluge,
      },
    ]);

    setNovaKarta({
      naziv: "",
      cena: "",
      dostupneKarte: "",
      tipBrojaKarata: "ograniceno",
      sesije: [],
      usluge: [],
    });
    setTipCene("placena");
    setNovaSesija({
      datumPocetka: "",
      datumKraja: "",
      vremePocetka: "",
      vremeKraja: "",
    });
    setSaveError("");
  }

  function handleRemoveKarta(idx) {
    setKarte((prev) => prev.filter((_, i) => i !== idx));
    setSaveError("");
  }

  function handleNext() {
    setSaveError("");

    if (tipKarte === "placena") {
      if (karte.length === 0) {
        setSaveError(
          "Za plaćene karte morate dodati bar jednu kartu pre nastavka."
        );
        return;
      }
      updateField("Karte", karte);
    } else {
      updateField("Karte", [{ besplatna: true }]);
    }

    navigate("/kreiraj-dogadjaj-mediji");
  }

  // Handlers for the Services Popup
  const handleOpenServicesPopup = () => {
    setUslugaPopup(true);
  };

  const handleCloseServicesPopup = () => {
    setUslugaPopup(false);
  };

  const handleSaveServices = (selectedServices) => {
    setNovaKarta((k) => ({ ...k, usluge: selectedServices }));
    handleCloseServicesPopup();
  };

  return (
    <div className="karte-page">
      <HederLogovan />
      <div className="karte-bg">
        <div className="karte-content">
          <div className="karte-title-row">
            <button className="karte-back" onClick={() => navigate(-1)}>
              &larr;
            </button>
            <h1 className="karte-title">Kreiraj svoj događaj</h1>
          </div>
          <div className="karte-progressbar">
            <div className="progress-item">
              <div className="progress-circle">1</div>
              <span className="progress-label">Opis</span>
            </div>
            <div className="progress-line"></div>
            <div className="progress-item">
              <div className="progress-circle">2</div>
              <span className="progress-label">Resursi</span>
            </div>
            <div className="progress-line"></div>
            <div className="progress-item active">
              <div className="progress-circle">3</div>
              <span className="progress-label">Karte</span>
            </div>
            <div className="progress-line"></div>
            <div className="progress-item">
              <div className="progress-circle">4</div>
              <span className="progress-label">Mediji</span>
            </div>
          </div>
          <div className="karte-type-section">
            <div className="karte-type-label">
              Izaberite tip karte koju želite da pravite
            </div>
            <div className="karte-type-row">
              <div
                className={`karte-type-card${
                  tipKarte === "placena" ? " active" : ""
                }`}
                onClick={() => {
                  setTipKarte("placena");
                  setSaveError("");
                }}
                tabIndex={0}
              >
                <div className="karte-type-ikonica">
                  <IoTicketOutline size={60} color="#4363ad" />
                </div>
                <div className="karte-type-title">Plaćena karta</div>
                <div className="karte-type-desc">
                  Prodaja ulaznica za tvoj događaj
                </div>
              </div>
              <div
                className={`karte-type-card${
                  tipKarte === "besplatna" ? " active" : ""
                }`}
                onClick={() => {
                  setTipKarte("besplatna");
                  setSaveError("");
                }}
                tabIndex={0}
              >
                <div className="karte-type-ikonica">
                  <img
                    src={free}
                    alt="Besplatna karta"
                    className="karte-type-ikonica-img"
                  />
                </div>
                <div className="karte-type-title">Besplatan ulazak</div>
                <div className="karte-type-desc">
                  Događaj bez naplate karata
                </div>
              </div>
            </div>
          </div>

          {tipKarte === "placena" && (
            <>
              <form onSubmit={handleAddKarta} className="karte-sale-form">
                <div className="karte-sale-section">
                  <div className="karte-sale-label">
                    Napravite karte za prodaju
                  </div>
                  <div className="karte-sale-list">
                    <div className="karte-sale-item">
                      <div
                        className="karte-sale-row"
                        style={{ alignItems: "center", gap: 10 }}
                      >
                        <input
                          className="karte-sale-input"
                          type="text"
                          name="naziv"
                          placeholder="Naziv karte (npr. Ulaz trodnevna)"
                          value={novaKarta.naziv}
                          onChange={(e) => {
                            setNovaKarta((k) => ({
                              ...k,
                              naziv: e.target.value,
                            }));
                            setKartaError("");
                          }}
                          style={{ flex: 1 }}
                        />
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 8,
                          }}
                        >
                          <input
                            className="karte-sale-input"
                            type="number"
                            min={0}
                            name="cena"
                            placeholder="Cena"
                            value={novaKarta.cena}
                            onChange={(e) => {
                              setNovaKarta((k) => ({
                                ...k,
                                cena: e.target.value,
                              }));
                              setKartaError("");
                            }}
                            style={{ width: "90px" }}
                            disabled={tipCene === "besplatna"}
                          />
                          <div style={{ display: "flex", gap: 8 }}>
                            <label
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 4,
                              }}
                              className="radio-label"
                            >
                              <input
                                type="radio"
                                name="tipCene"
                                value="placena"
                                checked={tipCene === "placena"}
                                onChange={() => {
                                  setTipCene("placena");
                                  setNovaKarta((k) => ({ ...k, cena: "" }));
                                }}
                              />{" "}
                              Plaćena
                            </label>
                            <label
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 4,
                              }}
                              className="radio-label"
                            >
                              <input
                                type="radio"
                                name="tipCene"
                                value="besplatna"
                                checked={tipCene === "besplatna"}
                                onChange={() => {
                                  setTipCene("besplatna");
                                  setNovaKarta((k) => ({ ...k, cena: "0" }));
                                }}
                              />{" "}
                              Besplatna
                            </label>
                          </div>
                        </div>
                      </div>
                      <div className="karte-sale-row">
                        <input
                          className="karte-sale-input"
                          type="date"
                          name="datumPocetka"
                          value={novaSesija.datumPocetka}
                          min={pocetniDatumGlavnog || minDateString()}
                          max={krajnjiDatumGlavnog}
                          onChange={(e) => {
                            setNovaSesija((s) => ({
                              ...s,
                              datumPocetka: e.target.value,
                              datumKraja: "",
                            }));
                            setSesijaError("");
                            setKartaError("");
                          }}
                        />
                        <select
                          className="karte-sale-input"
                          name="vremePocetka"
                          value={novaSesija.vremePocetka}
                          onChange={(e) => {
                            setNovaSesija((s) => ({
                              ...s,
                              vremePocetka: e.target.value,
                            }));
                            setSesijaError("");
                            setKartaError("");
                          }}
                          disabled={!novaSesija.datumPocetka}
                        >
                          <option value="">Vreme početka</option>
                          {dostupnaVremenaPocetak.map((vreme) => (
                            <option key={vreme} value={vreme}>
                              {vreme}
                            </option>
                          ))}
                        </select>
                        <input
                          className="karte-sale-input"
                          type="date"
                          name="datumKraja"
                          value={novaSesija.datumKraja}
                          min={
                            novaSesija.datumPocetka ||
                            pocetniDatumGlavnog ||
                            minDateString()
                          }
                          max={krajnjiDatumGlavnog}
                          onChange={(e) => {
                            setNovaSesija((s) => ({
                              ...s,
                              datumKraja: e.target.value,
                            }));
                            setSesijaError("");
                            setKartaError("");
                          }}
                        />
                        <select
                          className="karte-sale-input"
                          name="vremeKraja"
                          value={novaSesija.vremeKraja}
                          onChange={(e) => {
                            setNovaSesija((s) => ({
                              ...s,
                              vremeKraja: e.target.value,
                            }));
                            setSesijaError("");
                            setKartaError("");
                          }}
                          disabled={
                            !novaSesija.datumKraja || !novaSesija.vremePocetka
                          }
                        >
                          <option value="">Vreme kraja</option>
                          {dostupnaVremenaKraj.map((vreme) => (
                            <option key={vreme} value={vreme}>
                              {vreme}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          className="karte-sale-add"
                          title="Dodaj sesiju"
                          onClick={handleAddSesija}
                        >
                          <FiPlusCircle size={22} />
                        </button>
                      </div>
                      {sesijaError && (
                        <div
                          style={{
                            color: "#c3362d",
                            fontSize: 15,
                            margin: "7px 0 0 4px",
                            fontWeight: 600,
                          }}
                        >
                          {sesijaError}
                        </div>
                      )}
                      <div
                        style={{
                          marginTop: 4,
                          display: "flex",
                          flexWrap: "wrap",
                          gap: 8,
                        }}
                      >
                        {novaKarta.sesije?.map((ses, i) => (
                          <div
                            key={i}
                            style={{
                              background: "#eaf0fd",
                              borderRadius: 8,
                              padding: "4px 10px",
                              display: "flex",
                              alignItems: "center",
                              gap: 7,
                              fontSize: 15,
                            }}
                          >
                            <span>
                              {ses.datumPocetka}
                              {ses.datumKraja ? ` - ${ses.datumKraja}` : ""}
                            </span>
                            <span>
                              {ses.vremePocetka} - {ses.vremeKraja}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleRemoveSesija(i)}
                              style={{
                                background: "none",
                                border: "none",
                                color: "#be2a2a",
                                cursor: "pointer",
                              }}
                            >
                              <FiTrash2 size={15} />
                            </button>
                          </div>
                        ))}
                      </div>

                      <div
                        className="karte-sale-row"
                        style={{
                          marginTop: 12,
                          justifyContent: "space-between",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 8,
                          }}
                        >
                          <input
                            className="karte-sale-input"
                            type="number"
                            min={1}
                            name="dostupneKarte"
                            placeholder={
                              novaKarta.tipBrojaKarata === "neograniceno"
                                ? "Neograničeno"
                                : "Broj karata"
                            }
                            value={novaKarta.dostupneKarte}
                            onChange={(e) => {
                              setNovaKarta((k) => ({
                                ...k,
                                dostupneKarte: e.target.value,
                              }));
                              setKartaError("");
                            }}
                            style={{ width: "150px" }}
                            disabled={
                              novaKarta.tipBrojaKarata === "neograniceno"
                            }
                          />
                          <div
                            className="radio-group"
                            style={{ display: "flex", gap: 8 }}
                          >
                            <label
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 4,
                              }}
                              className="radio-label"
                            >
                              <input
                                type="radio"
                                name="tipBrojaKarata"
                                value="ograniceno"
                                checked={
                                  novaKarta.tipBrojaKarata === "ograniceno"
                                }
                                onChange={() =>
                                  setNovaKarta((k) => ({
                                    ...k,
                                    tipBrojaKarata: "ograniceno",
                                  }))
                                }
                              />
                              Ograničeno
                            </label>
                            <label
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 4,
                              }}
                              className="radio-label"
                            >
                              <input
                                type="radio"
                                name="tipBrojaKarata"
                                value="neograniceno"
                                checked={
                                  novaKarta.tipBrojaKarata === "neograniceno"
                                }
                                onChange={() =>
                                  setNovaKarta((k) => ({
                                    ...k,
                                    tipBrojaKarata: "neograniceno",
                                    dostupneKarte: "",
                                  }))
                                }
                              />
                              Neograničeno
                            </label>
                          </div>
                        </div>
                        <button
                          type="button"
                          title="Dodaj usluge"
                          onClick={handleOpenServicesPopup}
                          className="karte-sale-add"
                        >
                          <FiPlusCircle size={20} style={{ marginRight: 5 }} />
                          Dodaj usluge
                        </button>
                        <button
                          type="submit"
                          className="karte-sale-add"
                          title="Dodaj ovu kartu"
                        >
                          <FiPlusCircle size={20} style={{ marginRight: 5 }} />
                          Dodaj kartu
                        </button>
                      </div>
                      {/* PRIKAZ NOVE GREŠKE ZA KARTU */}
                      {kartaError && (
                        <div
                          style={{
                            color: "#c3362d",
                            fontSize: 15,
                            margin: "7px 0 0 4px",
                            fontWeight: 600,
                          }}
                        >
                          {kartaError}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </form>
              <div style={{ marginBottom: 20 }}>
                {karte.length > 0 && (
                  <>
                    <div className="karte-sale-label">Dodate karte</div>
                    <div className="karte-sale-list">
                      {karte.map((k, idx) => (
                        <div
                          key={idx}
                          className="karte-sale-item"
                          style={{ background: "#f6fbff" }}
                        >
                          <KreiranaKarta
                            naziv={k.naziv}
                            cena={k.cena}
                            sesije={k.sesije}
                            usluge={k.usluge} // Passing the services to the display component
                          />
                          <button
                            type="button"
                            className="karte-sale-trash"
                            style={{
                              background: "#ffeaea",
                              color: "#c94a4a",
                              marginTop: 8,
                            }}
                            onClick={() => handleRemoveKarta(idx)}
                          >
                            <FiTrash2 style={{ marginRight: 4 }} />
                            Ukloni
                          </button>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </>
          )}

          {tipKarte === "besplatna" && (
            <div className="karte-sale-section">
              <div
                className="karte-sale-label"
                style={{ marginTop: 22, marginBottom: 18 }}
              >
                Događaj je besplatan, nije potrebno definisati karte.
              </div>
            </div>
          )}
          {saveError && (
            <div
              style={{
                color: "#c3362d",
                fontSize: 15,
                margin: "0 0 10px 0",
                fontWeight: 600,
              }}
            >
              {saveError}
            </div>
          )}
          <div className="form-btn-row right">
            <button
              className="submit-btn big"
              type="button"
              onClick={handleNext}
            >
              Sačuvaj i nastavi
            </button>
          </div>
        </div>
      </div>

      {uslugaPopup && (
        <ServicesPopup
          usluge={dogadjaj.Usluge}
          onClose={handleCloseServicesPopup}
          onSave={handleSaveServices}
          initialSelectedServices={novaKarta.usluge} // OVDE PROSLEĐUJEMO POČETNO STANJE
        />
      )}
      <Footer />
    </div>
  );
}
