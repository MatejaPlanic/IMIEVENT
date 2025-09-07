import React, { useEffect, useState, useRef } from "react";
import { useParams } from "react-router-dom";
// Fi ikone su zamenjene inline SVG-ovima
import "./DogadjajUredi.css";
import UlogovanHeder from "../../komponente/HederLogovan";
import Footer from "../../komponente/Footer";
import Loader, { CenteredLoader } from "../../komponente/Loader";
import UslugaKartica from "../../komponente/UslugaKartica";
import { v4 as uuidv4 } from "uuid";
import { useNavigate } from "react-router-dom";
import IzborKategorijaPopup from "../KreirajDogadjaj/IzborKategorijaPopup";
import config from "../../config";
const FiCalendar = (props) => (
  <svg
    {...props}
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="feather feather-calendar"
  >
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
    <line x1="16" y1="2" x2="16" y2="6"></line>
    <line x1="8" y1="2" x2="8" y2="6"></line>
    <line x1="3" y1="10" x2="21" y2="10"></line>
  </svg>
);
const FiClock = (props) => (
  <svg
    {...props}
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="feather feather-clock"
  >
    <circle cx="12" cy="12" r="10"></circle>
    <polyline points="12 6 12 12 16 14"></polyline>
  </svg>
);
const FiTrash2 = (props) => (
  <svg
    {...props}
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="feather feather-trash-2"
  >
    <polyline points="3 6 5 6 21 6"></polyline>
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
    <line x1="10" y1="11" x2="10" y2="17"></line>
    <line x1="14" y1="11" x2="14" y2="17"></line>
  </svg>
);
const FiPlusCircle = (props) => (
  <svg
    {...props}
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="feather feather-plus-circle"
  >
    <circle cx="12" cy="12" r="10"></circle>
    <line x1="12" y1="8" x2="12" y2="16"></line>
    <line x1="8" y1="12" x2="16" y2="12"></line>
  </svg>
);
// Dodate Lucide ikone kao inline SVG komponente
const FiTicket = (props) => (
  <svg
    {...props}
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M2 14.99V7c0-1.1.9-2 2-2h16c1.1 0 2 .9 2 2v7.99c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2z" />
    <circle cx="8" cy="11" r="2" />
    <path d="M12 11h8" />
  </svg>
);
const FiPackage = (props) => (
  <svg
    {...props}
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M12.89 1.45l8 4A2 2 0 0 1 22 7.24v9.52a2 2 0 0 1-1.11 1.79l-8 4a2 2 0 0 1-1.79 0l-8-4a2 2 0 0 1-1.11-1.79V7.24a2 2 0 0 1 1.11-1.79l8-4a2 2 0 0 1 1.79 0z" />
    <polyline points="2.32 6.78 12 12.55 21.68 6.78" />
    <line x1="12" y1="22.55" x2="12" y2="12.55" />
  </svg>
);
const FiMapPin = (props) => (
  <svg
    {...props}
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M12 21.7C17.3 17 22 13.5 22 10a8 8 0 0 0-16 0c0 3.5 4.7 7 10 11.7z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);
const FiInfo = (props) => (
  <svg
    {...props}
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="16" x2="12" y2="12" />
    <line x1="12" y1="8" x2="12" y2="8" />
  </svg>
);
const FiTag = (props) => (
  <svg
    {...props}
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M20.5 4.5l-1.5-1.5a2.12 2.12 0 0 0-3 0L3 16v5h5L20.5 7.5a2.12 2.12 0 0 0 0-3z" />
    <polyline points="14.5 3.5 17 6 20.5 2.5" />
    <line x1="17.5" y1="6.5" x2="10" y2="14" />
  </svg>
);
const FiDollarSign = (props) => (
  <svg
    {...props}
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <line x1="12" y1="1" x2="12" y2="23" />
    <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
  </svg>
);
const FiUsers = (props) => (
  <svg
    {...props}
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);
const FiGrid3X3 = (props) => (
  <svg
    {...props}
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
    <line x1="12" y1="3" x2="12" y2="21" />
    <line x1="3" y1="12" x2="21" y2="12" />
    <line x1="3" y1="9" x2="21" y2="9" />
    <line x1="3" y1="15" x2="21" y2="15" />
    <line x1="9" y1="3" x2="9" y2="21" />
    <line x1="15" y1="3" x2="15" y2="21" />
  </svg>
);

const styles = `
/* ------------------ VARS & ANIMATIONS ------------------ */
:root {
  --overlay-bg: rgba(0, 0, 0, 0.45);
  --popup-bg: #ffffff;
  --popup-radius: 14px;
  --popup-shadow: 0 14px 40px rgba(0, 0, 0, 0.22);
  --text-color: #111827; /* slate-900 */
  --muted-color: #6b7280; /* gray-500 */
  --primary: #2563eb;     /* blue-600 */
  --primary-hover: #1d4ed8; /* blue-700 */
  --btn-muted: #f3f4f6;    /* gray-100 */
  --btn-muted-hover: #e5e7eb; /* gray-200 */
}

@keyframes popup-fade-in {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes popup-pop-in {
  0% { transform: translateY(6px) scale(0.98); opacity: 0; }
  100% { transform: translateY(0) scale(1); opacity: 1; }
}

/* ------------------ Provera čuvanja popup ------------------ */
.ProveraCuvanja_popup_overlay {
  position: fixed;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: var(--overlay-bg);
  z-index: 5000;
  animation: popup-fade-in 120ms ease-out;
  backdrop-filter: blur(2px);
}

.ProveraCuvanja_popup_content {
  width: min(460px, 92vw);
  background: var(--popup-bg);
  color: var(--text-color);
  border-radius: var(--popup-radius);
  box-shadow: var(--popup-shadow);
  padding: 22px 20px;
  text-align: center;
  animation: popup-pop-in 140ms ease-out;
}

.ProveraCuvanja_popup_content h3 {
  margin: 0 0 8px 0;
  font-size: 1.15rem;
}

.ProveraCuvanja_popup_content p {
  margin: 0 0 14px 0;
  color: var(--muted-color);
}

.ProveraCuvanja_dugmad {
  display: flex;
  gap: 10px;
  justify-content: center;
  margin-top: 6px;
}

.ProveraCuvanja_dugmad button {
  appearance: none;
  border: 0;
  cursor: pointer;
  font-weight: 600;
  font-size: 0.95rem;
  padding: 10px 16px;
  border-radius: 10px;
  transition: background-color 160ms ease, color 160ms ease, transform 60ms ease, box-shadow 200ms ease;
}

.ProveraCuvanja_dugmad .btn-da {
  background: var(--primary);
  color: #fff;
  box-shadow: 0 8px 18px rgba(37, 99, 235, 0.35);
}
.ProveraCuvanja_dugmad .btn-da:hover {
  background: var(--primary-hover);
}
.ProveraCuvanja_dugmad .btn-da:active {
  transform: translateY(1px);
}

.ProveraCuvanja_dugmad .btn-ne {
  background: var(--btn-muted);
  color: var(--text-color);
}
.ProveraCuvanja_dugmad .btn-ne:hover {
  background: var(--btn-muted-hover);
}

.ProveraCuvanja_dugmad button:focus-visible {
  outline: 3px solid rgba(37, 99, 235, 0.45);
  outline-offset: 2px;
}

@media (max-width: 420px) {
  .ProveraCuvanja_dugmad { flex-direction: column; }
  .ProveraCuvanja_dugmad button { width: 100%; }
}

/* ------------------ Sub-event modal (parity with create flow) ------------------ */
.modal-bg {
  position: fixed;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: var(--overlay-bg);
  z-index: 5000; /* above other popups */
  animation: popup-fade-in 120ms ease-out;
  backdrop-filter: blur(2px);
}

.sub-modal-card {
  width: min(880px, 96vw);
  background: var(--popup-bg);
  color: var(--text-color);
  border-radius: var(--popup-radius);
  box-shadow: var(--popup-shadow);
  animation: popup-pop-in 140ms ease-out;
  display: flex;
  flex-direction: column;
}

.sub-modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 18px;
  border-bottom: 1px solid #e5e7eb;
}

.sub-modal-body {
  padding: 16px 18px;
}

.sub-modal-footer {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
  padding: 14px 18px 18px;
  border-top: 1px solid #e5e7eb;
}

.sub-section { margin-bottom: 14px; }
.sub-label { display: block; font-weight: 600; margin-bottom: 6px; }
.sub-label .req { color: #dc2626; }
.sub-input {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  outline: none;
}
.sub-input:focus { border-color: var(--primary); box-shadow: 0 0 0 3px rgba(37,99,235,.15); }

.sub-row { display: flex; align-items: center; gap: 10px; }
.sub-row.space-between { justify-content: space-between; }
.sub-row.end { justify-content: flex-end; }

.sub-grid-4 {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
}
@media (max-width: 900px) { .sub-grid-4 { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 520px) { .sub-grid-4 { grid-template-columns: 1fr; } }

.sub-chips { display: flex; flex-wrap: wrap; gap: 8px; margin: 8px 0 12px; }
.sub-chip {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  border-radius: 9999px;
  background: #f3f4f6;
  color: #111827;
}
.sub-chip-remove {
  appearance: none;
  border: 0;
  background: transparent;
  cursor: pointer;
  font-weight: 700;
  color: #6b7280;
}
.sub-chip-remove:hover { color: #111827; }

.sub-muted { color: var(--muted-color); font-size: .95rem; }
.sub-error { color: #dc2626; font-weight: 600; }
.mt { margin-top: 8px; }

.btn-primary {
  appearance: none;
  border: 0;
  cursor: pointer;
  font-weight: 700;
  font-size: 0.95rem;
  padding: 10px 16px;
  border-radius: 10px;
  transition: background-color 160ms ease, color 160ms ease, transform 60ms ease, box-shadow 200ms ease;
  background: var(--primary);
  color: #fff;
  box-shadow: 0 8px 18px rgba(37, 99, 235, 0.25);
}
.btn-primary:hover { background: var(--primary-hover); }
.btn-primary:active { transform: translateY(1px); }

.btn-ghost {
  appearance: none;
  border: 0;
  cursor: pointer;
  font-weight: 700;
  font-size: 0.95rem;
  padding: 10px 16px;
  border-radius: 10px;
  background: var(--btn-muted);
  color: var(--text-color);
}
.btn-ghost:hover { background: var(--btn-muted-hover); }
`;

export default function DogadjajUredi() {
  const navigate = useNavigate();
  const [prikazPotvrdeBrisanja, setPrikazPotvrdeBrisanja] = useState(false);
  const [uspesnoObrisan, setUspesnoObrisan] = useState(false);
  const { id } = useParams();
  const [prikazProvereCuvanja, setPrikazProvereCuvanja] = useState(false);
  const [dogadjaj, setDogadjaj] = useState(null);
  const [prikazKarte, setPrikazKarte] = useState(true);
  const [prikazResurs, setPrikazResurs] = useState(false);
  const [loading, setLoading] = useState(true);
  const [noveSesijePoKarti, setNoveSesijePoKarti] = useState({});
  const [kreirajPodDogadjajOpen, setKreirajPodDogadjajOpen] = useState(false);
  const [showUslugePopup, setShowUslugePopup] = useState(false);
  const [selektovaneUsluge, setSelektovaneUsluge] = useState([]);
  const [otvorenUslugePopup, setOtvorenUslugePopup] = useState(null);
  const [nazivPodDogadjaja, setNazivPodDogadjaja] = useState("");
  const [opisPodDogadjaja, setOpisPodDogadjaja] = useState("");
  const [slikaPodDogadjaja, setSlikaPodDogadjaja] = useState(null);
  const [sesijePodDogadjaja, setSesijePodDogadjaja] = useState([]);
  const [podErr, setPodErr] = useState("");
  const [sesijaErr, setSesijaErr] = useState("");
  const [editPodId, setEditPodId] = useState(null); // null => create, otherwise edit
  const [novaSesijapod, setNovaSesijapod] = useState({
    pocetanDatum: "",
    pocetnoVreme: "",
    krajnjiDatum: "",
    krajnjeVreme: "",
  });
  const LOKACIJE_KOORDINATE = {
  Beograd: [44.8125, 20.4612],
  "Novi Sad": [45.255, 19.845],
  Niš: [43.3209, 21.8958],
  Kragujevac: [44.0128, 20.911],
  Subotica: [46.1003, 19.6657],
  Zrenjanin: [45.3836, 20.3991],
  Pančevo: [44.8708, 20.6403],
  Čačak: [43.8914, 20.3497],
  "Novi Pazar": [43.1367, 20.5122],
  Kraljevo: [43.7244, 20.687],
  Smederevo: [44.6636, 20.9275],
  Leskovac: [42.9981, 21.9461],
  Užice: [43.8546, 19.8488],
  Valjevo: [44.2751, 19.898],
  Vranje: [42.5514, 21.8956],
  Šabac: [44.7503, 19.6906],
  Požarevac: [44.6213, 21.1878],
  Sombor: [45.7742, 19.1121],
  Pirot: [43.1531, 22.5859],
  Zaječar: [43.9036, 22.2736],
  Drugo: [44.8125, 20.4612],
};
  function formatDatumDMY(dt) {
  if (!dt) return "";
  const d = new Date(dt);
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}
  const sviDatumiGlavnogDogadjaja = (dogadjaj?.sesije || []).flatMap(
    (sesija) => {
      const datumi = [];
      let currentDate = new Date(sesija.datumPocetka);
      const endDate = new Date(sesija.datumKraja);
      while (currentDate <= endDate) {
        datumi.push(currentDate.toISOString().substring(0, 10));
        currentDate.setDate(currentDate.getDate() + 1);
      }
      return datumi;
    }
  );
  const syncKarteSaUslugama = () => {
    setDogadjaj((prev) => {
      const noveKarte = prev?.karte?.map((karta) => {
        if (!karta.usluge) return karta;

        const noveUsluge = karta.usluge
          .map((usluga) => {
            const uslugaDogadjaja = prev.usluge.find((u) => u.id === usluga.id);
            if (!uslugaDogadjaja) return null;

            const validniPaketi = usluga.izabraniPaket.filter((paket) =>
              uslugaDogadjaja.izabraniPaket.some((dp) => dp.id === paket.id)
            );

            if (validniPaketi.length === 0) return null;

            return { ...usluga, izabraniPaket: validniPaketi };
          })
          .filter(Boolean);

        return { ...karta, usluge: noveUsluge };
      });

      return { ...prev, karte: noveKarte };
    });

    // isto uradi i za novaKarta
    setNovaKarta((prev) => {
      if (!prev?.usluge) return prev;

      const noveUsluge = prev.usluge
        .map((usluga) => {
          const uslugaDogadjaja = dogadjaj.usluge.find(
            (u) => u.id === usluga.id
          );
          if (!uslugaDogadjaja) return null;

          const validniPaketi = usluga.izabraniPaket.filter((paket) =>
            uslugaDogadjaja.izabraniPaket.some((dp) => dp.id === paket.id)
          );

          if (validniPaketi.length === 0) return null;

          return { ...usluga, izabraniPaket: validniPaketi };
        })
        .filter(Boolean);

      return { ...prev, usluge: noveUsluge };
    });
  };

  useEffect(() => {
    syncKarteSaUslugama();
  }, [dogadjaj?.usluge]);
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
      dogadjaj?.sesije?.length > 0 ? dogadjaj.sesije[0].datumPocetka : null;
    const krajnjiDatumGlavnog =
      dogadjaj?.sesije?.length > 0
        ? dogadjaj.sesije[dogadjaj.sesije.length - 1].datumKraja
        : null;
    const prviDatumGlavnogObj = dogadjaj?.sesije?.find(
      (s) => s.datumPocetka === pocetniDatumGlavnog
    );
    const poslednjiDatumGlavnogObj = dogadjaj?.sesije?.find(
      (s) => s.datumKraja === krajnjiDatumGlavnog
    );

    if (novaSesijapod.pocetanDatum) {
      let pocetnoVremeStart, pocetnoVremeEnd;
      if (novaSesijapod.pocetanDatum === pocetniDatumGlavnog) {
        pocetnoVremeStart = prviDatumGlavnogObj.vremePocetka.substring(0, 5);
        pocetnoVremeEnd = "23:59";
      } else if (novaSesijapod.pocetanDatum === krajnjiDatumGlavnog) {
        pocetnoVremeStart = "00:00";
        pocetnoVremeEnd = poslednjiDatumGlavnogObj.vremeKraja.substring(0, 5);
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

    if (novaSesijapod.krajnjiDatum && novaSesijapod.pocetnoVreme) {
      let krajnjeVremeStart, krajnjeVremeEnd;
      const pocetniDatum = new Date(novaSesijapod.pocetanDatum);
      const krajnjiDatum = new Date(novaSesijapod.krajnjiDatum);

      if (pocetniDatum.getTime() === krajnjiDatum.getTime()) {
        krajnjeVremeStart = novaSesijapod.pocetnoVreme;
        krajnjeVremeEnd =
          novaSesijapod.pocetanDatum === krajnjiDatumGlavnog
            ? poslednjiDatumGlavnogObj.VremeKraja.substring(0, 5)
            : "23:59";
      } else {
        krajnjeVremeStart = "00:00";
        krajnjeVremeEnd =
          novaSesijapod.krajnjiDatum === krajnjiDatumGlavnog
            ? poslednjiDatumGlavnogObj.VremeKraja.substring(0, 5)
            : "23:59";
      }

      const [startSati, startMinuti] = krajnjeVremeStart
        ?.split(":")
        .map(Number);
      const [endSati, endMinuti] = krajnjeVremeEnd?.split(":").map(Number);
      setDostupnaVremenaKraj(
        generisiVremena(startSati, startMinuti, endSati, endMinuti)
      );
    } else {
      setDostupnaVremenaKraj([]);
    }
  }, [
    novaSesijapod?.pocetanDatum,
    novaSesijapod?.krajnjiDatum,
    novaSesijapod?.pocetnoVreme,
    dogadjaj?.sesije,
  ]);
  const jedinstveniDatumi = [...new Set(sviDatumiGlavnogDogadjaja)].sort();
  const [dostupnaVremenaPocetak, setDostupnaVremenaPocetak] = useState([]);
  const [dostupnaVremenaKraj, setDostupnaVremenaKraj] = useState([]);
  const [podDogadjaji, setPodDogadjaji] = useState([]);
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
  const [isServiceLokalnaPopupOpen, setIsServiceLokalnaPopupOpen] =
    useState(false);
  const [selectedService, setSelectedService] = useState(null);
  const [isAddServicePopupOpen, setIsAddServicePopupOpen] = useState(false);
  // Funkcija za otvaranje popup-a sa detaljima usluge
  const handleViewServiceDetails = (usluga, idx) => {
    setSelectedService(usluga);
    setSelectedServiceIdx(idx);
    setIsServicePopupOpen(true);
  };
  const PregledLokalne = (usluga, idx) => {
    setSelectedService(usluga);
    setSelectedServiceIdx(idx);
    setIsServiceLokalnaPopupOpen(true);
  };
  function updatePodDogadjaji(noviPodDogadjaji) {
    setDogadjaj((prev) => ({
      ...prev,
      podDogadjaji: noviPodDogadjaji,
    }));
  }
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
  const [imaKarata, setImaKarata] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalResurs, setModalResurs] = useState(null);
  const [lokacijaFilter, setLokacijaFilter] = useState("");
  const [pretragaFilter, setPretragaFilter] = useState("");
  const [strana, setStrana] = useState();
  const [velicinaStrane, setVelicinaStrane] = useState();
  const [kategorijeFilter, setKategorijeFilter] = useState("");
  const [usluga, setUsluga] = useState();
  const [korisnik, setKorisnik] = useState();
  const [izabraniPaket, setIzabraniPaket] = useState();
  const [izabraniPaketi, setIzabraniPaketi] = useState([]);
  const [nazivUsluge, setNazivUsluge] = useState("");
  const [opisUsluge, setOpisUsluge] = useState("");
  const [kolicinaUsluge, setKolicinaUsluge] = useState(0);
  const [lokalniResursi, setLokalniResursi] = useState(null);
  const [KreirajUsluguOpen, setKreirajUsluguOpen] = useState(false);

  // === GALERIJA: refs & state ===
const galleryInputRef = useRef(null);
const replaceInputRef = useRef(null);
const [replaceIdx, setReplaceIdx] = useState(null);

const MAX_SLIKE = 20;
const MAX_MB = 8;

// Pretvori backend base64 (bez headera) u data URL za <img>
const getEventGallerySrcs = (d) =>
  (d?.slike || []).map((b64) =>
    String(b64).startsWith("data:") ? b64 : `data:image/jpeg;base64,${b64}`
  );

// Dodavanje više fajlova odjednom
const handleGalleryAdd = (e) => {
  const files = Array.from(e.target.files || []);
  if (files.length === 0) return;

  // ograničenje broja
  const preCount = dogadjaj?.slike?.length || 0;
  if (preCount + files.length > MAX_SLIKE) {
    alert(`Maksimalno ${MAX_SLIKE} slika po događaju.`);
    return;
  }

  const readers = [];
  files.forEach((file) => {
    if (!file.type.startsWith("image/")) return;
    if (file.size > MAX_MB * 1024 * 1024) {
      alert(`"${file.name}" je veća od ${MAX_MB} MB.`);
      return;
    }
    const fr = new FileReader();
    fr.onload = () => {
      const dataUrl = String(fr.result || "");
      const base64 = dataUrl.split(",")[1] || "";
      setDogadjaj((prev) => ({
        ...prev,
        slike: [...(prev.slike || []), base64],
      }));
    };
    fr.readAsDataURL(file);
    readers.push(fr);
  });

  // reset input da dozvoli ponovno biranje istih fajlova
  e.target.value = "";
};

// Brisanje po indeksu
const removeGalleryImage = (idx) => {
  setDogadjaj((prev) => {
    const next = [...(prev.slike || [])];
    const removed = next[idx];

    next.splice(idx, 1);

    // ako je naslovna ista kao uklonjena, pokušaj setovati novu (prva) ili null
    let slika = prev.slika || null;
    if (slika && (slika === removed || `data:image/jpeg;base64,${slika}` === removed)) {
      slika = next[0] || null;
    }
    return { ...prev, slike: next, slika };
  });
};

// Zamena postojeće slike novom
const startReplaceImage = (idx) => {
  setReplaceIdx(idx);
  replaceInputRef.current?.click();
};

const handleReplaceChange = (e) => {
  const file = e.target.files?.[0];
  e.target.value = "";
  if (!file || replaceIdx == null) return;
  if (!file.type.startsWith("image/")) {
    alert("Izaberite sliku (JPG/PNG).");
    return;
  }
  if (file.size > MAX_MB * 1024 * 1024) {
    alert(`Slika je veća od ${MAX_MB} MB.`);
    return;
  }
  const fr = new FileReader();
  fr.onload = () => {
    const dataUrl = String(fr.result || "");
    const base64 = dataUrl.split(",")[1] || "";
    setDogadjaj((prev) => {
      const arr = [...(prev.slike || [])];
      arr[replaceIdx] = base64;

      // ako je zamijenjena baš naslovna (po istom base64), ažuriraj je
      let slika = prev.slika;
      const currentSrc = arr[replaceIdx];
      if (slika && slika === currentSrc) {
        slika = base64;
      }
      return { ...prev, slike: arr, slika };
    });
    setReplaceIdx(null);
  };
  fr.readAsDataURL(file);
};

// Postavi sliku iz galerije kao naslovnu (cover)
const setAsCoverFromGallery = (idx) => {
  setDogadjaj((prev) => {
    const arr = [...(prev.slike || [])];
    if (idx < 0 || idx >= arr.length) return prev;
    const [picked] = arr.splice(idx, 1);
    arr.unshift(picked); // naslovna je uvek arr[0]
    return { ...prev, slike: arr };
  });
};

// Jednostavno pomeranje levo/desno
const moveImage = (idx, dir) => {
  setDogadjaj((prev) => {
    const arr = [...(prev.slike || [])];
    const ni = idx + dir;
    if (ni < 0 || ni >= arr.length) return prev;
    [arr[idx], arr[ni]] = [arr[ni], arr[idx]];
    return { ...prev, slike: arr };
  });
};

  function handleAddTvojaUsluga(usluga) {

    const noviNiz = [...(dogadjaj.tvojeUsluge || []), usluga];
    dogadjaj.tvojeUsluge = noviNiz;


  }

  function handleAddPaket(resurs, paket) {
    setIzabraniPaketi((prev) => {
      const postoji = prev.some((p) => p.id === paket.id);

      if (postoji) {
        return prev.map((p) => (p.id === paket.id ? paket : p));
      }

      return [...prev, paket];
    });
  }

  function handleRemovePaket(resursId, paketid) {
    setIzabraniPaketi((prev) => prev.filter((p) => !(p.paketid === paketid)));

    const key = `${resursId}-${paketid}`;
    setCheckedMap((prev) => {
      const updatedMap = { ...prev };
      delete updatedMap[key];
      return updatedMap;
    });
  }
  function handleAddResurs(resurs, paketi) {
    const base64slike =
      resurs?.slike && resurs?.slike?.length > 0 ? resurs?.slike : null;

    const usluge = dogadjaj.usluge || [];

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
    dogadjaj.usluge = noviNiz;



    // resetuj izabrane pakete i checkboxe
    setIzabraniPaketi([]);
    setCheckedMap({});
    setModalResurs(null);
    setUsluga(null);
  }
  const handleRemoveKarta = (index) => {
    const updatedKarte = [...dogadjaj.karte];
    updatedKarte.splice(index, 1); // izbaci kartu na poziciji index
    setDogadjaj({ ...dogadjaj, karte: updatedKarte });
  };
  function handleAddPodDogadjaj() {
    // Validacija kao u create flow
    if (!nazivPodDogadjaja.trim()) {
      setPodErr("Unesite naziv poddogađaja.");
      return;
    }
    if (sesijePodDogadjaja.length === 0) {
      setPodErr("Dodajte barem jednu sesiju poddogađaja.");
      return;
    }
    setPodErr("");

    if (editPodId) {
      // update existing
      const updated = podDogadjaji.map((p) =>
        p.id === editPodId
          ? {
              ...p,
              naziv: nazivPodDogadjaja,
              opis: opisPodDogadjaja,
              slika: slikaPodDogadjaja,
              sesije: sesijePodDogadjaja,
            }
          : p
      );
      setPodDogadjaji(updated);
      updatePodDogadjaji(updated);
    } else {
      // create new
      const noviPodDogadjaj = {
        id: uuidv4(),
        naziv: nazivPodDogadjaja,
        opis: opisPodDogadjaja,
        slika: slikaPodDogadjaja,
        sesije: sesijePodDogadjaja,
      };
      const next = [...podDogadjaji, noviPodDogadjaj];
      setPodDogadjaji(next);
      updatePodDogadjaji(next);
    }
    setKreirajPodDogadjajOpen(false);
    setNazivPodDogadjaja("");
    setOpisPodDogadjaja("");
    setSlikaPodDogadjaja(null);
    setSesijePodDogadjaja([]);
    setSesijaErr("");
    setPodErr("");
    setEditPodId(null);
  }
  // === NOVO: naslovna slika događaja ===
  const coverInputRef = useRef(null);
  const [coverPreview, setCoverPreview] = useState(null);

const getDogadjajCoverSrc = (d) => {
  if (!d) return null;
  if (d.slike?.length) return `data:image/jpeg;base64,${d.slike[0]}`;
  if (d.slikaUrl) return d.slikaUrl;
  return null;
};

  useEffect(() => {
    setCoverPreview(getDogadjajCoverSrc(dogadjaj));
  }, [dogadjaj]);

  const handleCoverClick = () => coverInputRef.current?.click();

  const handleCoverChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      alert("Izaberite sliku (JPG/PNG).");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
  const dataUrl = String(reader.result || "");
  const base64 = dataUrl.split(",")[1] || "";

  setDogadjaj((prev) => {
    const arr = [...(prev.slike || [])];
    const dupIdx = arr.indexOf(base64);
    if (dupIdx > -1) arr.splice(dupIdx, 1); 
    arr.unshift(base64); 
    return { ...prev, slike: arr };
  });
  setCoverPreview(dataUrl); 
};
    reader.readAsDataURL(file);
  };

  const ukloniSlikuDogadjaja = (e) => {
  e?.stopPropagation?.();
  setDogadjaj((prev) => {
    const arr = [...(prev.slike || [])];
    if (arr.length) arr.shift(); 
    return { ...prev, slike: arr };
  });
};

  function handleRemovePodDogadjaj(id) {
    const noviPodDogadjaji = podDogadjaji.filter((p) => p.id !== id);
    setPodDogadjaji(noviPodDogadjaji);
    updatePodDogadjaji(noviPodDogadjaji);
  }

  const [checkedMap, setCheckedMap] = useState({});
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
  const kategorijeOpcije = {
    Muzika: ["Koncerti", "Festivali", "Klubovi", "Klasika"],
    "Sport i rekreacija": ["Utakmice", "Turniri", "Trke", "Planinarenje"],
    "Edukacija i karijera": [
      "Konferencije",
      "Radionice",
      "Seminari",
      "Umrežavanje",
    ],
    "Umetnost i kultura": ["Pozorište", "Izložbe", "Film", "Balet"],
    "Zabava i noćni život": ["Žurke", "Kvizovi", "Karaoke", "Standup"],
    Drugo: [],
  };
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
  const [imaJos, setImaJos] = useState();
  const [dostupneUsluge, setDostupneUsluge] = useState();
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
      } catch (err) {
        console.error("Greška prilikom fetchovanja:", err);
      }
    };
    fetchFiltered();
    UzmiUsluguIKorisnika();
  }, [modalResurs]);
  const [dostupnaVremenaPocetakKarte, setDostupnaVremenaPocetakKarte] =
    useState([]);
  const [dostupnaVremenaKrajKarte, setDostupnaVremenaKrajKarte] = useState([]);
  useEffect(() => {
    const generisiVremena = (startSati, startMinuti, endSati, endMinuti) => {
      let vremena = [];
      let currentTime = new Date();
      currentTime.setHours(startSati, startMinuti, 0, 0);

      const endTime = new Date();
      endTime.setHours(endSati, endMinuti, 0, 0);

      if (
        startSati > endSati ||
        (startSati === endSati && startMinuti > endMinuti)
      ) {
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

    const getSesijaZaDatum = (datum) => {
      return dogadjaj?.sesije?.find((s) => {
        const pocetak = new Date(s.datumPocetka);
        const kraj = new Date(s.datumKraja);
        const izabrani = new Date(datum);
        return izabrani >= pocetak && izabrani <= kraj;
      });
    };

    // Logika za pod-događaj (novaSesijapod)
    if (novaSesijapod.pocetanDatum) {
      let sesijaPocetka = getSesijaZaDatum(novaSesijapod.pocetanDatum);
      let startVremePocetak = "00:00";
      if (sesijaPocetka) {
        startVremePocetak = sesijaPocetka.vremePocetka.substring(0, 5);
      }
      const [startSati, startMinuti] = startVremePocetak.split(":").map(Number);
      setDostupnaVremenaPocetak(
        generisiVremena(startSati, startMinuti, 23, 59)
      );
    } else {
      setDostupnaVremenaPocetak([]);
    }

    if (novaSesijapod.krajnjiDatum && novaSesijapod.pocetnoVreme) {
      let sesijaKraja = getSesijaZaDatum(novaSesijapod.krajnjiDatum);
      let startVremeKraj = "00:00";
      let endVremeKraj = "23:59";

      if (novaSesijapod.pocetanDatum === novaSesijapod.krajnjiDatum) {
        startVremeKraj = novaSesijapod.pocetnoVreme;
        if (sesijaKraja) {
          endVremeKraj = sesijaKraja.vremeKraja.substring(0, 5);
        }
      } else {
        if (sesijaKraja) {
          endVremeKraj = sesijaKraja.vremeKraja.substring(0, 5);
        }
      }

      const [startSati, startMinuti] = startVremeKraj?.split(":").map(Number);
      const [endSati, endMinuti] = endVremeKraj?.split(":").map(Number);
      setDostupnaVremenaKraj(
        generisiVremena(startSati, startMinuti, endSati, endMinuti)
      );
    } else {
      setDostupnaVremenaKraj([]);
    }
  }, [
    novaSesijapod?.pocetanDatum,
    novaSesijapod?.krajnjiDatum,
    novaSesijapod?.pocetnoVreme,
    dogadjaj?.sesije,
  ]);

  useEffect(() => {
    fetchFiltered();
  }, [pretragaFilter, kategorijeFilter, lokacijaFilter, strana]);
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
  const minDateString2 = () => {
    return dogadjaj?.sesije?.length > 0
      ? new Date(dogadjaj.sesije[0].datumPocetka).toISOString().substring(0, 10)
      : "";
  };

  const maxDateString2 = () => {
    return dogadjaj?.sesije?.length > 0
      ? new Date(dogadjaj.sesije[dogadjaj.sesije.length - 1].datumKraja)
          .toISOString()
          .substring(0, 10)
      : "";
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
    setNovaKartaNovaSesija({
      datumPocetka: "",
      vremePocetka: "",
      datumKraja: "",
      vremeKraja: "",
    });
    setKartaError(""); // Očisti grešku nakon uspešnog dodavanja
    setNemaKarata(false); // Ako je prethodno bilo "nema karata", sada postoji
  };
  const todayString = () => {
    const d = new Date();
    return d.toISOString().split("T")[0];
  };

  const minDateString = () => todayString();
  const [noveSesijeKarata, setNoveSesijeKarata] = useState({});

  const [sesijaErrorkarte, setSesijaErrorkarte] = useState("");
  const handleNovaSesijaChange = (index, name, value) => {
    // Provera da li je noveSesijePoKarti niz; ako nije, kreiraj prazan niz
    const currentSesije = Array.isArray(noveSesijePoKarti)
      ? noveSesijePoKarti
      : [];

    // Kreiraj kopiju niza za ažuriranje stanja
    const updatedSesije = [...currentSesije];

    // Ako element na datom indeksu ne postoji, kreiraj ga kao prazan objekat
    if (!updatedSesije[index]) {
      updatedSesije[index] = {};
    }

    // Ažuriraj sesiju
    updatedSesije[index] = { ...updatedSesije[index], [name]: value };

    // Resetuj greške
    setSesijaErrorkarte("");

    // Logika validacije
    const pocetanDatum = updatedSesije[index].datumPocetka;
    const krajnjiDatum = updatedSesije[index].datumKraja;
    const pocetnoVreme = updatedSesije[index].vremePocetka;
    const krajnjeVreme = updatedSesije[index].vremeKraja;

    if (name === "datumPocetka") {
      updatedSesije[index].datumKraja = "";
      updatedSesije[index].vremePocetka = "";
      updatedSesije[index].vremeKraja = "";
    } else if (name === "datumKraja") {
      if (
        pocetanDatum &&
        krajnjiDatum &&
        new Date(krajnjiDatum) < new Date(pocetanDatum)
      ) {
        setSesijaErrorkarte("Krajnji datum ne može biti pre početnog datuma.");
        return;
      }
    }

    // Provera da li sesija traje najmanje 60 minuta
    if (pocetanDatum && krajnjiDatum && pocetnoVreme && krajnjeVreme) {
      const start = new Date(`${pocetanDatum}T${pocetnoVreme}`);
      const end = new Date(`${krajnjiDatum}T${krajnjeVreme}`);
      const razlikaUMinutima = (end.getTime() - start.getTime()) / (1000 * 60);

      if (razlikaUMinutima < 60) {
        setSesijaErrorkarte("Sesija mora trajati najmanje 60 minuta.");
        return;
      }
    }

    setNoveSesijePoKarti(updatedSesije);
  };
  const  obrisiDogadjaj = (id) => {
    
    const token = localStorage.getItem("token");
       
              
    (async() => {
    const res = await fetch(`${config.baseURL}/api/dogadjaj/obrisi`, {
      method: "POST",
      headers: { "Content-Type": "application/json",
                Authorization: "Bearer " + token,
      },
      body: JSON.stringify({ IdDogadjaja: id }),
    });
    if(!res)
      console.log("Greska pri brisanju");
    if(res.ok)
    {
      navigate("/pocetna");
    }
  })();
  };
  const handleAddSesijaKarti = (karteIdx) => {
    const novaSesija = noveSesijePoKarti[karteIdx];
    if (!novaSesija) return;

    // Ovde ubacuješ novu sesiju u kartu
    setDogadjaj((prev) => {
      const updated = { ...prev };
      updated.karte = [...updated.karte];
      updated.karte[karteIdx] = {
        ...updated.karte[karteIdx],
        sesije: [...(updated.karte[karteIdx].sesije || []), novaSesija],
      };
      return updated;
    });

    // resetuj privremena polja za tu kartu
    setNoveSesijePoKarti((prev) => ({
      ...prev,
      [karteIdx]: {
        datumPocetka: "",
        vremePocetka: "",
        datumKraja: "",
        vremeKraja: "",
      },
    }));
  };

  const handleTogglePaket = (uslugaId, paketId) => {
    if (!dogadjaj || !dogadjaj.usluge) return;

    // nađi uslugu direktno po id-ju
    const uslugaIndex = dogadjaj.usluge.findIndex((u) => u.id === uslugaId);
    if (uslugaIndex === -1) return;

    const usluga = dogadjaj.usluge[uslugaIndex];

    // toggle logika:
    const postoji = usluga.izabraniPaket.some((p) => p.id === paketId);
    if (postoji) {
      // ako postoji → izbaci ga
      usluga.izabraniPaket = usluga.izabraniPaket.filter(
        (p) => p.id !== paketId
      );
    } else {
      // ako ne postoji → dodaj ga nazad (ako imaš izvor paketa)
      const paketZaDodavanje = selectedService?.izabraniPaket.find(
        (p) => p.id === paketId
      );
      if (paketZaDodavanje) {
        usluga.izabraniPaket = [...usluga.izabraniPaket, paketZaDodavanje];
      }
    }

    // ❗ ako nema više paketa u toj usluzi → obriši uslugu iz dogadjaj.usluge
    if (usluga.izabraniPaket.length === 0) {
      const noveUsluge = dogadjaj.usluge.filter((u) => u.id !== uslugaId);
      setDogadjaj((prev) => ({ ...prev, usluge: noveUsluge }));
    } else {
      // update konkretne usluge u nizu
      const noveUsluge = [...dogadjaj.usluge];
      noveUsluge[uslugaIndex] = { ...usluga };
      setDogadjaj((prev) => ({ ...prev, usluge: noveUsluge }));
    }

    // osveži popup detalj ako je otvoren
    if (selectedService && selectedService.id === uslugaId) {
      setSelectedService({ ...usluga });
    }

  };

  // Handler za uklanjanje sesije za POSTOJEĆU kartu
  const handleRemoveSesijaKarte = (kartaIndex, sesijaIndex) => {
    const updatedKarte = [...dogadjaj.karte];
    updatedKarte[kartaIndex] = {
      ...updatedKarte[kartaIndex],
      sesije: updatedKarte[kartaIndex].sesije.filter(
        (_, i) => i !== sesijaIndex
      ),
    };
    setDogadjaj((prev) => ({ ...prev, karte: updatedKarte }));
  };

  // Handleri za polja nove karte
  const handleNewKartaChange = (e) => {
    const { name, value } = e.target;
    setNovaKarta((prev) => ({ ...prev, [name]: value }));
  };

  // Handleri za radio dugmiće tipa broja karata za NOVU kartu
  const handleNewKartaTipBrojaKarataChange = (tip) => {
    setNovaKarta((prev) => ({
      ...prev,
      dostupneKarte: tip === "ograniceno" ? prev.dostupneKarte || 1 : null,
    }));
  };

  // Handleri za input broja karata za NOVU kartu
  const handleNewKartaBrojKarataChange = (value) => {
    setNovaKarta((prev) => ({ ...prev, dostupneKarte: Number(value) }));
  };

  // Handleri za inpute sesije za NOVU kartu
  const handleNewKartaNovaSesijaChange = (name, value) => {
    setNovaKartaNovaSesija((prev) => {
      const updatedSesija = { ...prev, [name]: value };

      // Resetuj greške
      setKartaError("");

      // Logika validacije preuzeta iz handleNovaSesijaChange
      const pocetanDatum = updatedSesija.datumPocetka;
      const krajnjiDatum = updatedSesija.datumKraja;
      const pocetnoVreme = updatedSesija.vremePocetka;
      const krajnjeVreme = updatedSesija.vremeKraja;

      if (name === "datumPocetka") {
        updatedSesija.datumKraja = "";
        updatedSesija.vremePocetka = "";
        updatedSesija.vremeKraja = "";
      } else if (name === "datumKraja") {
        if (
          pocetanDatum &&
          krajnjiDatum &&
          new Date(krajnjiDatum) < new Date(pocetanDatum)
        ) {
          setKartaError("Krajnji datum ne može biti pre početnog datuma.");
          return updatedSesija;
        }
      }

      if (pocetanDatum && krajnjiDatum && pocetnoVreme && krajnjeVreme) {
        const start = new Date(`${pocetanDatum}T${pocetnoVreme}`);
        const end = new Date(`${krajnjiDatum}T${krajnjeVreme}`);
        const razlikaUMinutima =
          (end.getTime() - start.getTime()) / (1000 * 60);
        if (razlikaUMinutima < 60) {
          setKartaError("Sesija mora trajati najmanje 60 minuta.");
          return updatedSesija;
        }
      }

      return updatedSesija;
    });
  };
  // Handler za dodavanje sesije za NOVU kartu
  const handleAddNewKartaSesija = () => {
    const { datumPocetka, vremePocetka, datumKraja, vremeKraja } =
      novaKartaNovaSesija;
    if (!datumPocetka || !vremePocetka || !datumKraja || !vremeKraja) {
      setKartaError("Popunite sva polja za sesiju nove karte!");
      return;
    }
    setNovaKarta((prev) => ({
      ...prev,
      sesije: [
        ...(prev.sesije || []),
        { datumPocetka, vremePocetka, datumKraja, vremeKraja },
      ],
    }));
    setNovaKartaNovaSesija({
      datumPocetka: "",
      vremePocetka: "",
      datumKraja: "",
      vremeKraja: "",
    }); // Resetuj inpute sesije za novu kartu
    setKartaError(""); // Resetuj grešku nakon uspešnog dodavanja
  };

  // Handler za uklanjanje sesije za NOVU kartu
  const handleRemoveNewKartaSesija = (sesijaIndex) => {
    setNovaKarta((prev) => ({
      ...prev,
      sesije: prev.sesije.filter((_, i) => i !== sesijaIndex),
    }));
  };

  // Handler za ažuriranje postojeće karte
  const handleUpdateExistingKarta = (kartaIndex) => {
    const currentKarta = dogadjaj.karte[kartaIndex];

    if (!currentKarta.naziv || currentKarta.cena === "") {
      setKartaUpdateErrors((prev) => ({
        ...prev,
        [kartaIndex]: "Popunite naziv i cenu za kartu!",
      }));
      return;
    }
    if (!currentKarta.sesije || currentKarta.sesije.length === 0) {
      setKartaUpdateErrors((prev) => ({
        ...prev,
        [kartaIndex]: "Karta mora imati bar jednu sesiju!",
      }));
      return;
    }

    // Ovde bi išla logika za slanje podataka na backend (npr. PUT API poziv)
    setKartaUpdateErrors((prev) => ({ ...prev, [kartaIndex]: "" })); // Očisti grešku ako je ažuriranje uspešno
    // Primer: fetch(`/api/updateKarta/${currentKarta.id}`, { method: 'PUT', body: JSON.stringify(currentKarta) });
  };
  const [izabraneKategorije, setIzabraneKategorije] = useState(
    dogadjaj?.kategorija || []
  );
  const [privremeneKategorije, setPrivremeneKategorije] = useState(
    dogadjaj?.kategorija || []
  );
  const [popupOtvoren, setPopupOtvoren] = useState(false);
  function otvoriKategorijePopup() {
    setPrivremeneKategorije(izabraneKategorije);
    setPopupOtvoren(true);
  }
  function sacuvajKategorije() {
    setIzabraneKategorije(privremeneKategorije);
    updateField();
    setPopupOtvoren(false);
  }
  function updateField() {
    dogadjaj.kategorija = privremeneKategorije;
  }
  useEffect(() => {
    if (!id) return;
    const ac = new AbortController();
    let mounted = true;

    (async () => {
      try {
        const res = await fetch(`${config.baseURL}/api/VratiDogadjajId/${id}`, {
          signal: ac.signal,
        });
        const data = await res.json();
        if (!mounted) return;
        data?.karte &&
        data?.karte?.length > 0 &&
        (data?.karte?.length == 1 && data?.karte[0]?.naziv != null
          ? true
          : false)
          ? setNemaKarata(false)
          : setNemaKarata(true);
        setPrivremeneKategorije(data?.kategorija);
        setPodDogadjaji(data?.podDogadjaji);
        setIzabraneKategorije(data?.kategorija);

        setDogadjaj(data);
        setLoading(false);
        // Prilagodite proveru da li ima karata - proverite da li je niz praza

        const token = localStorage.getItem("token");
        if (token) {
          fetch(`${config.baseURL}/api/Aktivnost`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: "Bearer " + token,
            },
            body: JSON.stringify({
              Tip: "Pregled",
              Aktinovst: `Pogledali ste detalje događaja: ${data.naziv}`,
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

  const handleAddSesijapod = () => {
    if (
      novaSesijapod.pocetanDatum &&
      novaSesijapod.pocetnoVreme &&
      novaSesijapod.krajnjiDatum &&
      novaSesijapod.krajnjeVreme
    ) {
      setSesijePodDogadjaja((prev) => [...prev, novaSesijapod]);
      setNovaSesijapod({
        pocetanDatum: "",
        pocetnoVreme: "",
        krajnjiDatum: "",
        krajnjeVreme: "",
      });
    }
  };
  const posaljiDogadjaj = async () => {
    if (nemaKarata) dogadjaj.karte = null;

    var cenaUsluga = 0;

    for (var i = 0; i < dogadjaj.usluge.length; i++) {
      for (var j = 0; j < dogadjaj.usluge[i].izabraniPaket.length; j++) {
        cenaUsluga += dogadjaj.usluge[i].izabraniPaket[j].cenaUsluge || 0;
      }
    }

    dogadjaj.cenaUsluga = cenaUsluga;
    try {
      // napravi plain klon (skida reaktivne reference)
      const payload = JSON.parse(JSON.stringify(dogadjaj));

      if (nemaKarata) payload.karte = null;

      // --- NORMALIZACIJA MAPE ---
      // ako nema mape uopšte, pošalji null da ne trigeruje Mapa.EventId validaciju
      if (!payload.mapa || Object.keys(payload.mapa).length === 0) {
        payload.mapa = null;
      } else {
        // obezbedi EventId
        const evtId =
          payload.mapa.eventId || payload.mapa.EventId || payload.id;
        // backend često čita PascalCase – postavi ga eksplicitno
        payload.mapa.EventId = evtId;
        // (opciono) ukloni camelCase duplikat da bude čisto
        delete payload.mapa.eventId;
      }
      // ---------------------------

      const res = await fetch(`${config.baseURL}/api/dogadjaj`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errText = await res.text();
        throw new Error(errText || "Neuspešan zahtev");
      }

      const data = await res.json();
      alert(data.poruka || "Uspešno sačuvano!");
      // ... ostatak tvog koda (Aktivnost itd.)
    } catch (error) {
      console.error("❌ Došlo je do greške:", error);
      alert("Greška prilikom slanja događaja!");
    }
  };

  const handleRemoveSesija = (index) => {
    setDogadjaj({
      ...dogadjaj,
      sesije: dogadjaj.sesije.filter((_, i) => i !== index),
    });
  };

  // Sub-event helpers (parity with create flow)
  const handleRemoveSesijaPod = (idx) => {
    setSesijePodDogadjaja((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleImageChange = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setSlikaPodDogadjaja(reader.result);
    reader.readAsDataURL(file);
  };

  const closeSubEventModal = () => {
    // reset form
    setNazivPodDogadjaja("");
    setOpisPodDogadjaja("");
    setSlikaPodDogadjaja(null);
    setSesijePodDogadjaja([]);
    setNovaSesijapod({
      pocetanDatum: "",
      pocetnoVreme: "",
      krajnjiDatum: "",
      krajnjeVreme: "",
    });
    setPodErr("");
    setSesijaErr("");
    setEditPodId(null);
    setKreirajPodDogadjajOpen(false);
  };

  const openEditPod = (pod) => {
    setEditPodId(pod.id);
    setNazivPodDogadjaja(pod.naziv || "");
    setOpisPodDogadjaja(pod.opis || "");
    setSlikaPodDogadjaja(pod.slika || null);
    setSesijePodDogadjaja(pod.sesije || []);
    setPodErr("");
    setSesijaErr("");
    setNovaSesijapod({
      pocetanDatum: "",
      pocetnoVreme: "",
      krajnjiDatum: "",
      krajnjeVreme: "",
    });
    setKreirajPodDogadjajOpen(true);
  };

  const sesijaSpremna = Boolean(
    novaSesijapod?.pocetanDatum &&
      novaSesijapod?.pocetnoVreme &&
      novaSesijapod?.krajnjiDatum &&
      novaSesijapod?.krajnjeVreme
  );

  if (loading)
    return (
      <>
        <UlogovanHeder />
        <CenteredLoader text="Učitavanje uređivanja…" minHeight={320} />
        <Footer />
      </>
    );
  if (!dogadjaj) return <p>Nema podataka</p>;

  return (
    <>
      <style>{styles}</style> {/* Ugrađeni stilovi */}
      <UlogovanHeder />
      <div className="dogadjaj-uredi">
        <div className="page-wrapper">
          <div className="vrhPregledaDogadjaja">
            <button
              className="btn zeleno"
              onClick={() => setPrikazProvereCuvanja(true)}
            >
              Sačuvaj izmene
            </button>
            <button
              className="btn plavo"
              onClick={() => navigate(`/dogadjaj/${dogadjaj.id}`)}
            >
              Pogledaj kao korisnik
            </button>
            <button
              className="btn crveno"
              onClick={() => setPrikazPotvrdeBrisanja(true)}
            >
              Obriši događaj
            </button>
          </div>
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
                <label htmlFor="opis">
                  Kategorije <span className="zvezdica">*</span>
                </label>
                <input
                  type="text"
                  readOnly
                  value={dogadjaj?.kategorija || []}
                  onClick={otvoriKategorijePopup}
                  placeholder="Izaberite kategoriju"
                  required
                  id="smele"
                  style={{ cursor: "pointer", background: "#f6f6fa" }}
                />
              </div>
              <div className={coverPreview ? "form-group" : "form-group-hidden"}>
                <label>Naslovna slika</label>
                <div className="event-cover" onClick={handleCoverClick}>
                  {coverPreview ? (
                    <>
                      <img
                        className="event-cover-img"
                        src={coverPreview}
                        alt="Naslovna slika"
                      />
                      <button
                        type="button"
                        className="event-cover-remove"
                        onClick={ukloniSlikuDogadjaja}
                        title="Ukloni sliku"
                      >
                        Ukloni
                      </button>
                    </>
                  ) : (
                    <div className="event-cover-placeholder">
                      Klikni da izabereš sliku (JPG/PNG)
                    </div>
                  )}
                </div>
                <input
                  ref={coverInputRef}
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={handleCoverChange}
                />
              </div>

              {/* Galerija slika (više slika) */}
<div className="form-group gallery-block">
  <div className="gallery-head">
    <label>
      <FiGrid3X3 style={{verticalAlign:'text-bottom'}} /> Galerija slika
    </label>
    <small className="sub-muted">
      Do {MAX_SLIKE} slika • max {MAX_MB} MB po slici
    </small>
  </div>

  { (dogadjaj.slike?.length || 0) > 0 ? (
    <div className="gallery-grid">
      {getEventGallerySrcs(dogadjaj).map((src, i) => (
        <div className="gallery-item" key={i}>
          {/* Badge ako je ovo sadašnja naslovna */}
          {dogadjaj.slika &&
            (dogadjaj.slika === dogadjaj.slike[i]) && (
              <span className="gallery-badge">Naslovna</span>
            )}

          <img className="gallery-thumb" src={src} alt={`Slika ${i+1}`} />
          <div className="gallery-actions">
            <button onClick={() => setAsCoverFromGallery(i)}>Postavi naslovnu</button>
            <button onClick={() => startReplaceImage(i)}>Zameni</button>
            <button onClick={() => removeGalleryImage(i)}>
              <FiTrash2 style={{verticalAlign:'text-bottom'}} />
            </button>
          </div>
        </div>
      ))}
    </div>
  ) : (
    <div className="sub-muted">Još uvek nema slika u galeriji.</div>
  )}

  <div className="gallery-add">
    <button type="button" onClick={() => galleryInputRef.current?.click()}>
      <FiPlusCircle style={{verticalAlign:'text-bottom'}} /> Dodaj slike
    </button>
    <input
      ref={galleryInputRef}
      type="file"
      accept="image/*"
      multiple
      className="sr-only"
      onChange={handleGalleryAdd}
    />
    <input
      ref={replaceInputRef}
      type="file"
      accept="image/*"
      className="sr-only"
      onChange={handleReplaceChange}
    />
  </div>
</div>


                <div className="form-group">
                  <label htmlFor="lokacija">
                    <FiMapPin size={18} /> Gde se nalazi vaš dogadjaj{" "}
                    <span className="zvezdica">*</span>
                  </label>
                  <select
                    id="lokacija"
                    name="lokacija"
                    value={dogadjaj?.lokacija || ""}   // vezano za state
                    onChange={handleChange}            // već definisana funkcija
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
                  <button
                    type="button"
                    className="btn sivo"
                    onClick={() => {
                      // otvaraš mapu sa trenutnim gradom
                      navigate(`/dogadjaj/${dogadjaj?.id}/mapa`, {
                        state: { fokusLokacija: LOKACIJE_KOORDINATE[dogadjaj?.lokacija], lokacijaNaziv: dogadjaj?.lokacija},
                      });
                    }}
                  >
                    🗺️ Izmeni mapu
                  </button>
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
                        <FiCalendar size={18} /> {formatDatumDMY(sesija.datumPocetka)}
                      </span>
                      <span>
                        <FiClock size={18} /> {sesija.vremePocetka}
                      </span>
                      <span>
                        <FiCalendar size={18} /> {formatDatumDMY(sesija.datumKraja)}
                      </span>
                      <span>
                        <FiClock size={18} /> {sesija.vremeKraja}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveSesija(i)}
                        title="Ukloni sesiju"
                      >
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
                    setNovaSesija({
                      ...novaSesija,
                      datumPocetka: e.target.value,
                    })
                  }
                  title="Datum početka"
                />
                <input
                  type="time"
                  value={novaSesija.vremePocetka}
                  onChange={(e) =>
                    setNovaSesija({
                      ...novaSesija,
                      vremePocetka: e.target.value,
                    })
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
                <button
                  type="button"
                  onClick={handleAddSesija}
                  title="Dodaj sesiju"
                >
                  <FiPlusCircle size={22} />
                </button>
              </div>

              {sesijaError && <div className="sesija-error">{sesijaError}</div>}
            </div>
          </div>

          {/* Sekcija za karte / resurse (prekidači) */}
          <div className="karte-toggle-buttons">
            {" "}
            {/* Promenjeno iz karte-wrapperr u karte-toggle-buttons */}
            <button
              onClick={() => {
                setPrikazKarte(true);
                setPrikazResurs(false);
              }}
              className={prikazKarte ? "active" : ""}
            >
              <h3>
                <FiTicket size={20} /> Karte
              </h3>
            </button>
            <button
              onClick={() => {
                setPrikazResurs(true);
                setPrikazKarte(false);
              }}
              className={prikazResurs ? "active" : ""}
            >
              <h3>
                <FiPackage size={20} /> Resursi
              </h3>
            </button>
          </div>

          {prikazKarte ? (
            <div className="card ticket-management-card">
              {" "}
              {/* Nova kartica za upravljanje kartama */}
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
                  {dogadjaj.karte &&
                    dogadjaj.karte.map((karta, i) =>
                      karta.naziv == null && i == 0 ? (
                        ""
                      ) : (
                        <div key={i} className="karte-sale-form">
                          <h3 className="formcard-title">
                            <FiTag size={20} /> Karta:{" "}
                            {karta.naziv || "Naziv karte"}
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
                                  setDogadjaj({
                                    ...dogadjaj,
                                    karte: updatedKarte,
                                  });
                                  setKartaUpdateErrors((prev) => ({
                                    ...prev,
                                    [i]: "",
                                  }));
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
                                    setDogadjaj({
                                      ...dogadjaj,
                                      karte: updatedKarte,
                                    });
                                    setKartaUpdateErrors((prev) => ({
                                      ...prev,
                                      [i]: "",
                                    }));
                                  }}
                                />
                                <div className="radio-group">
                                  <label className="radio-label">
                                    <input
                                      type="radio"
                                      name={`tipCene-${i}`}
                                      checked={
                                        karta.cena !== "" &&
                                        parseFloat(karta.cena) > 0
                                      }
                                      onChange={() => {
                                        const updatedKarte = [
                                          ...dogadjaj.karte,
                                        ];
                                        updatedKarte[i].cena =
                                          updatedKarte[i].cena === "0"
                                            ? "1"
                                            : updatedKarte[i].cena || "1";
                                        setDogadjaj({
                                          ...dogadjaj,
                                          karte: updatedKarte,
                                        });
                                        setKartaUpdateErrors((prev) => ({
                                          ...prev,
                                          [i]: "",
                                        }));
                                      }}
                                    />{" "}
                                    Plaćena
                                  </label>
                                  <label className="radio-label">
                                    <input
                                      type="radio"
                                      name={`tipCene-${i}`}
                                      checked={karta.cena === "0"}
                                      onChange={() => {
                                        const updatedKarte = [
                                          ...dogadjaj.karte,
                                        ];
                                        updatedKarte[i].cena = "0";
                                        setDogadjaj({
                                          ...dogadjaj,
                                          karte: updatedKarte,
                                        });
                                        setKartaUpdateErrors((prev) => ({
                                          ...prev,
                                          [i]: "",
                                        }));
                                      }}
                                    />{" "}
                                    Besplatna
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
                                      <FiCalendar size={15} />{" "}
                                      {formatDatumDMY(sesija.datumPocetka)}{" "}
                                      {sesija.vremePocetka}
                                    </span>
                                    <span>
                                      <FiClock size={15} /> {formatDatumDMY(sesija.datumKraja)}{" "}
                                      {sesija.vremeKraja}
                                    </span>
                                    <button
                                      onClick={() =>
                                        handleRemoveSesijaKarte(i, si)
                                      }
                                      title="Ukloni sesiju"
                                    >
                                      <FiTrash2 size={15} />
                                    </button>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <p className="no-sessions">
                                Nema dodatih sesija za ovu kartu.
                              </p>
                            )}

                            <div className="karte-sale-row">
                              <input
                                className="karte-sale-input"
                                type="date"
                                value={noveSesijePoKarti[i]?.datumPocetka || ""}
                                onChange={(e) =>
                                  handleNovaSesijaChange(
                                    i,
                                    "datumPocetka",
                                    e.target.value
                                  )
                                }
                                min={minDateString2()}
                                max={maxDateString2()}
                              />
                              <input
                                className="karte-sale-input"
                                type="time"
                                value={noveSesijePoKarti[i]?.vremePocetka || ""}
                                onChange={(e) =>
                                  handleNovaSesijaChange(
                                    i,
                                    "vremePocetka",
                                    e.target.value
                                  )
                                }
                                disabled={!noveSesijePoKarti[i]?.datumPocetka}
                              />
                              <input
                                className="karte-sale-input"
                                type="date"
                                value={noveSesijePoKarti[i]?.datumKraja || ""}
                                onChange={(e) =>
                                  handleNovaSesijaChange(
                                    i,
                                    "datumKraja",
                                    e.target.value
                                  )
                                }
                                min={noveSesijePoKarti[i]?.datumPocetka || ""}
                                max={maxDateString2()}
                                disabled={!noveSesijePoKarti[i]?.datumPocetka}
                              />
                              <input
                                className="karte-sale-input"
                                type="time"
                                value={noveSesijePoKarti[i]?.vremeKraja || ""}
                                onChange={(e) =>
                                  handleNovaSesijaChange(
                                    i,
                                    "vremeKraja",
                                    e.target.value
                                  )
                                }
                                disabled={
                                  !noveSesijePoKarti[i]?.datumKraja ||
                                  !noveSesijePoKarti[i]?.vremePocetka
                                }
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
                            {sesijaErrorkarte && (
                              <p className="error-message">
                                {sesijaErrorkarte}
                              </p>
                            )}
                            {kartaUpdateErrors[i] && (
                              <div className="karta-error">
                                {kartaUpdateErrors[i]}
                              </div>
                            )}
                          </div>

                          <div className="karte-sale-footer">
                            <div className="karte-broj-opcije">
                              {karta.dostupneKarte !== null && (
                                <input
                                  className="karte-sale-input karte-broj-input"
                                  type="number"
                                  min={1}
                                  value={karta.dostupneKarte}
                                  onChange={(e) =>
                                    handleBrojKarataChange(i, e.target.value)
                                  }
                                  placeholder="Broj karata"
                                />
                              )}
                              <div className="radio-group">
                                <label className="radio-label">
                                  <input
                                    type="radio"
                                    name={`tipBrojaKarata-${i}`}
                                    checked={karta.dostupneKarte !== null}
                                    onChange={() =>
                                      handleTipBrojaKarataChange(
                                        i,
                                        "ograniceno"
                                      )
                                    }
                                  />{" "}
                                  Ograničeno
                                </label>
                                <label className="radio-label">
                                  <input
                                    type="radio"
                                    name={`tipBrojaKarata-${i}`}
                                    checked={karta.dostupneKarte === null}
                                    onChange={() =>
                                      handleTipBrojaKarataChange(
                                        i,
                                        "neograniceno"
                                      )
                                    }
                                  />{" "}
                                  Neograničeno
                                </label>
                              </div>
                            </div>
                            <button
                              type="button"
                              className="karte-add-btn"
                              onClick={() => setOtvorenUslugePopup(i)}
                              title="Prikaži usluge"
                            >
                              <FiTag size={20} /> Usluge
                            </button>
                            <button
                              type="button"
                              className="karte-delete-btn"
                              onClick={() => handleRemoveKarta(i)}
                              title="Obriši kartu"
                            >
                              <FiTrash2 size={20} /> Obriši kartu
                            </button>
                          </div>
                        </div>
                      )
                    )}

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
                              <input
                                type="radio"
                                name="tipCeneNewKarta"
                                checked={
                                  novaKarta.cena !== "" &&
                                  parseFloat(novaKarta.cena) > 0
                                }
                                onChange={() =>
                                  setNovaKarta((prev) => ({
                                    ...prev,
                                    cena: "1",
                                  }))
                                }
                              />{" "}
                              Plaćena
                            </label>
                            <label className="radio-label">
                              <input
                                type="radio"
                                name="tipCeneNewKarta"
                                checked={novaKarta.cena === "0"}
                                onChange={() =>
                                  setNovaKarta((prev) => ({
                                    ...prev,
                                    cena: "0",
                                  }))
                                }
                              />{" "}
                              Besplatna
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
                                <FiCalendar size={15} /> {formatDatumDMY(sesija.datumPocetka)}{" "}
                                {sesija.vremePocetka}
                              </span>
                              <span>
                                <FiClock size={15} /> {formatDatumDMY(sesija.datumKraja)}{" "}
                                {sesija.vremeKraja}
                              </span>
                              <button
                                onClick={() => handleRemoveNewKartaSesija(si)}
                                title="Ukloni sesiju"
                              >
                                <FiTrash2 size={15} />
                              </button>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="no-sessions">
                          Nema dodatih sesija za ovu kartu.
                        </p>
                      )}

                      <div className="karte-sale-row">
                        <input
                          type="date"
                          name="datumPocetka"
                          value={novaKartaNovaSesija.datumPocetka || ""}
                          onChange={(e) =>
                            handleNewKartaNovaSesijaChange(
                              e.target.name,
                              e.target.value
                            )
                          }
                          min={minDateString2()}
                          max={maxDateString2()}
                        />

                        <input
                          type="time"
                          name="vremePocetka"
                          value={novaKartaNovaSesija.vremePocetka || ""}
                          onChange={(e) =>
                            handleNewKartaNovaSesijaChange(
                              e.target.name,
                              e.target.value
                            )
                          }
                        />

                        <input
                          type="date"
                          name="datumKraja"
                          value={novaKartaNovaSesija.datumKraja || ""}
                          onChange={(e) =>
                            handleNewKartaNovaSesijaChange(
                              e.target.name,
                              e.target.value
                            )
                          }
                          min={novaKartaNovaSesija.datumPocetka || ""}
                          max={maxDateString2()}
                        />

                        <input
                          type="time"
                          name="vremeKraja"
                          value={novaKartaNovaSesija.vremeKraja || ""}
                          onChange={(e) =>
                            handleNewKartaNovaSesijaChange(
                              e.target.name,
                              e.target.value
                            )
                          }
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
                            onChange={(e) =>
                              handleNewKartaBrojKarataChange(e.target.value)
                            }
                            placeholder="Broj karata"
                          />
                        )}
                        <div className="radio-group">
                          <label className="radio-label">
                            <input
                              type="radio"
                              name="tipBrojaKarataNew"
                              checked={novaKarta.dostupneKarte !== null}
                              onChange={() =>
                                handleNewKartaTipBrojaKarataChange("ograniceno")
                              }
                            />{" "}
                            Ograničeno
                          </label>
                          <label className="radio-label">
                            <input
                              type="radio"
                              name="tipBrojaKarataNew"
                              checked={novaKarta.dostupneKarte === null}
                              onChange={() =>
                                handleNewKartaTipBrojaKarataChange(
                                  "neograniceno"
                                )
                              }
                            />{" "}
                            Neograničeno
                          </label>
                        </div>
                      </div>
                      <button
                        type="button"
                        className="karte-add-btn"
                        onClick={() => setShowUslugePopup(true)}
                        title="Dodaj usluge karti"
                      >
                        <FiTag size={20} /> Dodaj usluge
                      </button>
                      <button
                        type="button"
                        className="karte-add-btn"
                        onClick={handleAddNewKarta}
                        title="Dodaj novu kartu"
                      >
                        <FiPlusCircle size={20} /> Dodaj kartu
                      </button>
                    </div>
                  </div>
                  {kartaError && (
                    <div className="karta-error">{kartaError}</div>
                  )}
                </>
              )}
            </div>
          ) : (
            /* Sekcija za usluge */
            <>
              <div className="usluge-wrapper card">
                <div className="usluge-header">
                  <h3>Usluge dostupne za ovaj događaj</h3>
                  <button
                    className="add-service-btn"
                    onClick={() => setModalOpen(true)}
                    title="Dodaj uslugu"
                  >
                    <FiPlusCircle size={20} /> Dodaj uslugu
                  </button>
                </div>
                {dogadjaj.usluge && dogadjaj.usluge.length > 0 ? (
                  <div className="usluge-list">
                    {dogadjaj.usluge
                      .filter(
                        (usluga) =>
                          usluga.izabraniPaket &&
                          usluga.izabraniPaket.length > 0
                      )
                      .map((usluga) => (
                        <div
                          key={usluga.id}
                          className="usluga-card"
                          onClick={() =>
                            handleViewServiceDetails(usluga, usluga.id)
                          }
                        >
                          <h4>{usluga.naziv}</h4>
                          <p>
                            <strong>Opis:</strong> {usluga.opis}
                          </p>
                          <p>
                            <strong>Lokacija:</strong> {usluga.lokacija}
                          </p>

                          {usluga.kategorije &&
                            usluga.kategorije.length > 0 && (
                              <p>
                                <strong>Kategorije:</strong> {usluga.kategorije}
                              </p>
                            )}
                          {usluga.kategorija && (
                            <p>
                              <strong>Glavna kategorija:</strong>{" "}
                              {usluga.kategorija}
                            </p>
                          )}

                          {usluga.nizSesija && usluga.nizSesija.length > 0 && (
                            <div className="usluga-sub-section">
                              <h5>
                                <FiCalendar size={15} /> Sesije usluge:
                              </h5>
                              {usluga.nizSesija.map((sesija, sesijaIdx) => (
                                <div
                                  key={sesijaIdx}
                                  className="usluga-sesija-item"
                                >
                                  <span>
                                    <FiCalendar size={15} /> Datum:{" "}
                                    {sesija.datum}
                                  </span>
                                  <span>
                                    <FiClock size={15} /> Vreme:{" "}
                                    {sesija.vremePocetno} -{" "}
                                    {sesija.vremeKrajnje}
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}

                          {usluga.nizCena && usluga.nizCena.length > 0 && (
                            <div className="usluga-sub-section">
                              <h5>
                                <FiDollarSign size={15} /> Opcije cena:
                              </h5>
                              {usluga.nizCena.map((cena, cenaIdx) => (
                                <div key={cenaIdx} className="usluga-cena-item">
                                  <span>
                                    {cena.nazivUsluge}: {cena.cenaUsluge} (
                                    {cena.nacinNaplacivanja})
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}

                          <div className="usluga-sub-section">
                            <h5>
                              <FiUsers size={15} /> Izabrani paket:
                            </h5>
                            {usluga.izabraniPaket.map((paket, paketIdx) => (
                              <div key={paketIdx} className="usluga-cena-item">
                                <span>
                                  {paket.nazivUsluge}: {paket.cenaUsluge} (
                                  {paket.nacinNaplacivanja})
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                  </div>
                ) : (
                  <p className="no-services">
                    Nema dostupnih usluga za ovaj događaj.
                  </p>
                )}
              </div>
              <div className="usluge-wrapper card">
                <div className="usluge-header">
                  <h3>Tvoje usluge za ovaj događaj</h3>
                  <button
                    className="add-service-btn"
                    onClick={() => setKreirajUsluguOpen(true)}
                    title="Dodaj uslugu"
                  >
                    <FiPlusCircle size={20} /> Dodaj uslugu
                  </button>
                </div>
                {dogadjaj.tvojeUsluge && dogadjaj.tvojeUsluge.length > 0 ? (
                  <div className="usluge-list">
                    {dogadjaj.tvojeUsluge.map((usluga) => (
                      <div
                        key={usluga.id}
                        className="usluga-card"
                        onClick={() => PregledLokalne(usluga, usluga.id)}
                      >
                        <h4>{usluga.naziv}</h4>
                        <p>
                          <strong>Opis:</strong> {usluga.opis}
                        </p>
                        <p>
                          <strong>Kolicina:</strong>
                          {usluga.kolicina}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="no-services">
                    Nema dostupnih usluga za ovaj događaj.
                  </p>
                )}
              </div>
              <div className="usluge-wrapper card">
                <div className="usluge-header">
                  <h3>Poddogadjaji</h3>
                  <button
                    className="add-service-btn"
                    title="Dodaj poddogađaj"
                    onClick={() => setKreirajPodDogadjajOpen(true)}
                  >
                    <FiPlusCircle size={20} /> Kreiraj poddogađaj
                  </button>
                </div>
                {dogadjaj.podDogadjaji && dogadjaj.podDogadjaji.length > 0 ? (
                  <div className="usluge-list">
                    {dogadjaj.podDogadjaji.map((poddogadjaj) => (
                      <div key={poddogadjaj.id} className="usluga-card">
                        <div
                          className="usluga-card-header"
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                          }}
                        >
                          <h4>{poddogadjaj.naziv}</h4>
                          <div
                            className="pod-actions"
                            style={{ display: "flex", gap: "8px" }}
                          >
                            <button
                              className="btn-ghost"
                              title="Uredi"
                              onClick={() => openEditPod(poddogadjaj)}
                            >
                              Uredi
                            </button>
                            <button
                              className="btn-ghost"
                              title="Obriši"
                              onClick={() =>
                                handleRemovePodDogadjaj(poddogadjaj.id)
                              }
                            >
                              Obriši
                            </button>
                          </div>
                        </div>
                        {poddogadjaj.opis && (
                          <p>
                            <strong>Opis:</strong> {poddogadjaj.opis}
                          </p>
                        )}
                        {poddogadjaj.sesije.map((sesija, idx) => (
                          <p key={idx}>
                            <strong>Sesija:</strong> {sesija.pocetanDatum}{" "}
                            {sesija.pocetnoVreme} — {sesija.krajnjiDatum}{" "}
                            {sesija.krajnjeVreme}
                          </p>
                        ))}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="no-services">
                    Nema poddogađaja za ovaj događaj.
                  </p>
                )}
              </div>
            </>
          )}
        </div>

        {selectedService && isServicePopupOpen && (
          <div
            className="DetaljiUnajmljeneUsluge_popup_overlay"
            onClick={() => setSelectedService(null)}
          >
            <div
              className="DetaljiUnajmljeneUsluge_popup_content"
              onClick={(e) => e.stopPropagation()}
            >
              <h3>Detalji usluge</h3>
              <p>
                <strong>Naziv:</strong> {selectedService.naziv}
              </p>
              <p>
                <strong>Opis:</strong> {selectedService.opis}
              </p>
              <p>
                <strong>Lokacija:</strong> {selectedService.lokacija}
              </p>

              <div className="DetaljiUnajmljeneUsluge_popup_sekcija">
                <h4>Paketi</h4>
                {selectedService.izabraniPaket &&
                selectedService.izabraniPaket.length > 0 ? (
                  selectedService.izabraniPaket.map((paket) => (
                    <div
                      key={paket.id}
                      className="DetaljiUnajmljeneUsluge_paket_stavka"
                    >
                      <input
                        type="checkbox"
                        checked={true}
                        onChange={() =>
                          setConfirmPopup({
                            open: true,
                            uslugaId: selectedService.id,
                            paketIndex: paket.id,
                          })
                        }
                      />
                      <span>
                        {paket.nazivUsluge} - {paket.cenaUsluge} (
                        {paket.nacinNaplacivanja})
                      </span>
                    </div>
                  ))
                ) : (
                  <p>Nema paketa</p>
                )}
              </div>

              <div className="DetaljiUnajmljeneUsluge_popup_dugmad">
                <button
                  onClick={() => {
                    setSelectedService(null);
                    setIsServicePopupOpen(false);
                  }}
                  className="DetaljiUnajmljeneUsluge_btn_ponisti"
                >
                  Zatvori
                </button>
              </div>
            </div>
          </div>
        )}

        {selectedService && isServiceLokalnaPopupOpen && (
          <div
            className="TvojaUslugaPrikaz_popup_overlay"
            onClick={() => setSelectedService(null)}
          >
            <div
              className="TvojaUslugaPrikaz_popup_content"
              onClick={(e) => e.stopPropagation()}
            >
              <h3>Detalji tvoje usluge</h3>

              <div className="TvojaUslugaPrikaz_popup_sekcija">
                <label>Naziv</label>
                <input
                  type="text"
                  value={selectedService.naziv}
                  onChange={(e) => {
                    const noviNaziv = e.target.value;
                    setSelectedService({
                      ...selectedService,
                      naziv: noviNaziv,
                    });
                    const usluga = dogadjaj.tvojeUsluge.find(
                      (u) => u.id === selectedService.id
                    );
                    if (usluga) usluga.naziv = noviNaziv;
                  }}
                />
              </div>

              <div className="TvojaUslugaPrikaz_popup_sekcija">
                <label>Opis</label>
                <textarea
                  value={selectedService.opis || ""}
                  onChange={(e) => {
                    const noviOpis = e.target.value;
                    setSelectedService({ ...selectedService, opis: noviOpis });
                    const usluga = dogadjaj.tvojeUsluge.find(
                      (u) => u.id === selectedService.id
                    );
                    if (usluga) usluga.opis = noviOpis;
                  }}
                />
              </div>

              <div className="TvojaUslugaPrikaz_popup_sekcija">
                <label>Količina</label>
                <input
                  type="number"
                  value={selectedService.kolicina ?? 0}
                  onChange={(e) => {
                    const novaKolicina = Number(e.target.value);
                    setSelectedService({
                      ...selectedService,
                      kolicina: novaKolicina,
                    });
                    const usluga = dogadjaj.tvojeUsluge.find(
                      (u) => u.id === selectedService.id
                    );
                    if (usluga) usluga.kolicina = novaKolicina;
                  }}
                />
              </div>

              <div className="TvojaUslugaPrikaz_popup_dugmad">
                <button
                  className="TvojaUslugaPrikaz_btn_ukloni"
                  onClick={() => {
                    dogadjaj.tvojeUsluge = dogadjaj.tvojeUsluge.filter(
                      (u) => u.id !== selectedService.id
                    );
                    setSelectedService(null);
                    setIsServiceLokalnaPopupOpen(false);
                  }}
                >
                  Ukloni uslugu
                </button>

                <button
                  onClick={() => {
                    setSelectedService(null);
                    setIsServiceLokalnaPopupOpen(false);
                  }}
                  className="TvojaUslugaPrikaz_btn_zatvori"
                >
                  Zatvori
                </button>
              </div>
            </div>
          </div>
        )}
        {/* Popup za dodavanje usluge (Placeholder) */}
        {modalOpen && (
          <>
            <div className="modal-bg">
              <div className="modal-resurs">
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
                          <div key={key} className="paket-karticaa">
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
                                  handleRemovePaket(usluga.id, paket.id);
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
                      onClick={() => handleAddResurs(usluga, izabraniPaketi)}
                      disabled={izabraniPaketi?.length === 0}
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
          </>
        )}
        {KreirajUsluguOpen && (
          <div
            className="DodajSvoju_modal_bg"
            onClick={() => setKreirajUsluguOpen(false)}
          >
            <div
              className="DodajSvoju_modal_sadrzaj"
              onClick={(e) => e.stopPropagation()}
            >
              <button onClick={() => setKreirajUsluguOpen(false)}>
                Zatvori
              </button>
              <h2>Dodaj svoju uslugu</h2>
              <div className="DodajSvoju_form_polje">
                <label>Naziv usluge:</label>
                <input
                  type="text"
                  value={nazivUsluge || ""}
                  onChange={(e) => setNazivUsluge(e.target.value)}
                  placeholder="Unesite naziv"
                  required
                />
              </div>
              <div className="DodajSvoju_form_polje">
                <label>Opis:</label>
                <textarea
                  value={opisUsluge}
                  onChange={(e) => setOpisUsluge(e.target.value)}
                  placeholder="Unesite opis"
                />
              </div>
              <div className="DodajSvoju_form_polje">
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
                className="DodajSvoju_btn"
                onClick={() => {
                  if (!nazivUsluge.trim()) {
                    alert("Molimo unesite naziv usluge.");
                    return;
                  }

                  const novaUsluga = {
                    id: Date.now().toString(),
                    naziv: nazivUsluge.trim(),
                    opis: opisUsluge.trim(),
                    kolicina: kolicinaUsluge,
                  };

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
        {confirmPopup.open && (
          <div
            className="IzbrisiResurs_popup_overlay"
            onClick={() =>
              setConfirmPopup({ open: false, uslugaId: null, paketId: null })
            }
          >
            <div
              className="IzbrisiResurs_popup_content"
              onClick={(e) => e.stopPropagation()}
            >
              <h3>Da li ste sigurni?</h3>
              <p>Želite da uklonite ovaj paket.</p>
              <div className="IzbrisiResurs_potvrda_dugmad">
                <button
                  className="IzbrisiResurs_dugme IzbrisiResurs_dugme_da"
                  onClick={() => {
                    handleTogglePaket(
                      confirmPopup.uslugaId,
                      confirmPopup.paketIndex
                    );
                    setConfirmPopup({
                      open: false,
                      uslugaId: null,
                      paketId: null,
                    });
                  }}
                >
                  Da
                </button>
                <button
                  className="IzbrisiResurs_dugme IzbrisiResurs_dugme_ne"
                  onClick={() =>
                    setConfirmPopup({
                      open: false,
                      uslugaId: null,
                      paketId: null,
                    })
                  }
                >
                  Ne
                </button>
              </div>
            </div>
          </div>
        )}
        {kreirajPodDogadjajOpen && (
          <div className="modal-bg" onClick={closeSubEventModal}>
            <div
              className="sub-modal-card"
              onClick={(e) => e.stopPropagation()}
            >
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

                <div className="sub-section">
                  <div className="sub-row space-between">
                    <h3>Sesije poddogađaja</h3>
                    {sesijaErr && <div className="sub-error">{sesijaErr}</div>}
                  </div>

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
                            handleRemoveSesijaPod(index);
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

                  <div className="sub-grid-4">
                    <div>
                      <label className="sub-label small">Početni datum</label>
                      <select
                        className="sub-input"
                        value={novaSesijapod.pocetanDatum}
                        onChange={(e) => {
                          setNovaSesijapod({
                            ...novaSesijapod,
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
                        value={novaSesijapod.pocetnoVreme}
                        onChange={(e) => {
                          setNovaSesijapod({
                            ...novaSesijapod,
                            pocetnoVreme: e.target.value,
                            krajnjeVreme: "",
                          });
                          setSesijaErr("");
                        }}
                        disabled={!novaSesijapod.pocetanDatum}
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
                        value={novaSesijapod.krajnjiDatum}
                        onChange={(e) => {
                          setNovaSesijapod({
                            ...novaSesijapod,
                            krajnjiDatum: e.target.value,
                            krajnjeVreme: "",
                          });
                          setSesijaErr("");
                        }}
                        disabled={!novaSesijapod.pocetanDatum}
                      >
                        <option value="">Izaberi</option>
                        {jedinstveniDatumi
                          .filter((d) => d >= novaSesijapod.pocetanDatum)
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
                        value={novaSesijapod.krajnjeVreme}
                        onChange={(e) => {
                          setNovaSesijapod({
                            ...novaSesijapod,
                            krajnjeVreme: e.target.value,
                          });
                          setSesijaErr("");
                        }}
                        disabled={
                          !novaSesijapod.krajnjiDatum ||
                          !novaSesijapod.pocetnoVreme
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
                      onClick={handleAddSesijapod}
                      disabled={!sesijaSpremna}
                      title={
                        !sesijaSpremna
                          ? "Popunite sva polja za sesiju"
                          : "Dodaj sesiju"
                      }
                    >
                      + Dodaj sesiju
                    </button>
                  </div>
                </div>

                {podErr && <div className="sub-error mt">{podErr}</div>}
              </div>

              <div className="sub-modal-footer">
                <button className="btn-primary" onClick={handleAddPodDogadjaj}>
                  {editPodId ? "Sačuvaj izmene" : "Kreiraj poddogađaj"}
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
      </div>
      <IzborKategorijaPopup
        otvoren={popupOtvoren}
        onZatvori={() => setPopupOtvoren(false)}
        kategorije={kategorijeOpcije}
        izabrane={privremeneKategorije}
        setIzabrane={setPrivremeneKategorije}
        onSacuvaj={sacuvajKategorije}
      />
      {otvorenUslugePopup !== null && (
        <div
          className={`DodajUsluguZaNovuKartu_popup_overlay ${
            otvorenUslugePopup !== null ? "visible" : ""
          }`}
        >
          <div className="DodajUsluguZaNovuKartu_popup_content">
            <h3>Usluge za kartu: {dogadjaj.karte[otvorenUslugePopup].naziv}</h3>

            {dogadjaj.usluge?.length > 0 ? (
              <ul className="DodajUsluguZaNovuKartu_lista">
                {dogadjaj.usluge.map((usluga, ui) => {
                  const karta = dogadjaj.karte[otvorenUslugePopup];
                  const imaUslugu = karta.usluge?.some(
                    (u) => u.id === usluga.id
                  );

                  return (
                    <li key={ui}>
                      <label>
                        <input
                          type="checkbox"
                          checked={imaUslugu}
                          onChange={(e) => {
                            let noveUsluge;
                            if (e.target.checked) {
                              noveUsluge = [...(karta.usluge || []), usluga];
                            } else {
                              noveUsluge = karta.usluge.filter(
                                (u) => u.id !== usluga.id
                              );
                            }

                            setDogadjaj((prev) => {
                              const noveKarte = [...prev.karte];
                              noveKarte[otvorenUslugePopup] = {
                                ...noveKarte[otvorenUslugePopup],
                                usluge: noveUsluge,
                              };
                              return { ...prev, karte: noveKarte };
                            });
                          }}
                        />
                        {usluga.naziv} – {usluga.opis}
                      </label>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="DodajUsluguZaNovuKartu_nema_usluga">
                Nema dostupnih usluga za događaj.
              </p>
            )}

            <div className="DodajUsluguZaNovuKartu_dugmad_kontejner">
              <button
                className="DodajUsluguZaNovuKartu_btn_zatvori"
                onClick={() => setOtvorenUslugePopup(null)}
              >
                Zatvori
              </button>

              <button
                className="DodajUsluguZaNovuKartu_btn_potvrdi"
                onClick={() => setOtvorenUslugePopup(null)}
              >
                Potvrdi
              </button>
            </div>
          </div>
        </div>
      )}
      {showUslugePopup && (
        <div className="DodajUslugeZaKartu_popup_overlay">
          <div className="DodajUslugeZaKartu_popup_content">
            <h3>Dodaj usluge za kartu: {novaKarta.naziv || "Nova karta"}</h3>

            {dogadjaj.usluge?.length > 0 ? (
              <ul className="DodajUslugeZaKartu_lista_usluga">
                {dogadjaj.usluge.map((usluga, ui) => (
                  <li key={ui}>
                    <label>
                      <input
                        type="checkbox"
                        checked={selektovaneUsluge.some(
                          (s) => s.id === usluga.id
                        )} // Ispravljena provera
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelektovaneUsluge((prev) => [...prev, usluga]);
                          } else {
                            setSelektovaneUsluge((prev) =>
                              prev.filter((item) => item.id !== usluga.id)
                            );
                          }
                        }}
                      />
                      {usluga.naziv} – {usluga.opis}
                    </label>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="DodajUslugeZaKartu_nema_usluga">
                Nema definisanih usluga za događaj.
              </p>
            )}

            <div className="DodajUslugeZaKartu_dugmad_akcija">
              <button
                className="DodajUslugeZaKartu_btn_izadji"
                onClick={() => setShowUslugePopup(false)}
              >
                Izađi
              </button>
              <button
                className="DodajUslugeZaKartu_btn_potvrdi"
                onClick={() => {
                  setNovaKarta((prev) => ({
                    ...prev,
                    usluge: selektovaneUsluge,
                  }));
                  setShowUslugePopup(false);
                }}
              >
                Potvrdi
              </button>
            </div>
          </div>
        </div>
      )}
      {prikazProvereCuvanja && (
        <div
          className="ProveraCuvanja_popup_overlay"
          onClick={() => setPrikazProvereCuvanja(false)}
        >
          <div
            className="ProveraCuvanja_popup_content"
            onClick={(e) => e.stopPropagation()}
          >
            <h3>Potvrda čuvanja</h3>
            <p>Da li ste sigurni da želite da sačuvate izmene?</p>
            <div className="ProveraCuvanja_poruka">
              <p>Ova akcija se ne može poništiti.</p>
            </div>
            <div className="ProveraCuvanja_dugmad">
              <button
                className="btn-da"
                onClick={() => {
                  posaljiDogadjaj();
                  setPrikazProvereCuvanja(false);
                }}
              >
                Da
              </button>
              <button
                className="btn-ne"
                onClick={() => setPrikazProvereCuvanja(false)}
              >
                Ne
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Popup za potvrdu brisanja događaja */}
      {prikazPotvrdeBrisanja && !uspesnoObrisan && (
        <div className="popup-overlay" onClick={() => setPrikazPotvrdeBrisanja(false)}>
          <div className="popup-content" onClick={e => e.stopPropagation()}>
            <h3>Potvrda brisanja</h3>
            <p>Da li ste sigurni da želite da obrišete ovaj događaj?</p>
            <div className="popup-buttons">
              <button
                className="btn-da"
                onClick={() => {
                  setUspesnoObrisan(true);
                  setTimeout(() => {
                    setPrikazPotvrdeBrisanja(false);
                    setUspesnoObrisan(false);
                    obrisiDogadjaj(dogadjaj.id);
                  }, 1200);
                }}
              >
                Da, obriši
              </button>
              <button
                className="btn-ne"
                onClick={() => setPrikazPotvrdeBrisanja(false)}
              >
                Otkaži
              </button>
            </div>
          </div>
        </div>
      )}
      {prikazPotvrdeBrisanja && uspesnoObrisan && (
        <div className="popup-overlay">
          <div className="popup-content">
            <h3>Uspešno izbrisan događaj</h3>
          </div>
        </div>
      )}
      <Footer />
    </>
  );
}
