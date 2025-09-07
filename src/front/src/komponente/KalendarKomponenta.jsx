import React, { useState, useEffect,useCallback  } from "react";
import {useNavigate } from 'react-router-dom';
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  addMonths,
  subMonths,
  format,
  isSameMonth,
  isToday,
} from "date-fns";
import srLatn from "./sr-Latn";
import "./Kalendar.css";
import config from "../config";
import EventCard from "../stranice/PocetnaStrana/KarticaSaDogadjajem";

const KalendarKomponenta = () => {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [dogadjajiPoDanu, setDogadjajiPoDanu] = useState({});
  const [sviDogadjaji, setSviDogadjaji] = useState({});
  const [izabraniDan, setIzabraniDan] = useState(format(new Date(), "yyyy-MM-dd"));
  const [isPratimChecked, setIsPratimChecked] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const navigate = useNavigate();
  const pragovi = [0, 1, 3, 5, 7];
  const boje = [
    "transparent",
    "rgba(59, 130, 246, 0.2)",
    "rgba(59, 130, 246, 0.4)",
    "rgba(59, 130, 246, 0.7)",
    "rgba(59, 130, 246, 1)",
  ];

  const toTitleCase = (str) => {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1);
  };

  const bojaPoBrojuFiksno = (broj) => {
    if (broj === 0) return boje[0];
    if (broj >= pragovi[pragovi.length - 1]) return boje[boje.length - 1];

    for (let i = pragovi.length - 1; i >= 0; i--) {
      if (broj >= pragovi[i]) {
        return boje[i];
      }
    }
    return boje[0];
  };

  const fetchMesec = useCallback(async () => {
    const godina = currentMonth.getFullYear();
    const mesec = currentMonth.getMonth() + 1;

    const token = localStorage.getItem("token");
    const headers = { "Content-Type": "application/json" };
    if (token) headers["Authorization"] = `Bearer ${token}`;

    try {
      const res = await fetch(`${config.baseURL}/api/DodajDatume/Mesec`, {
        method: "POST",
        headers,
        cache: "no-store",
        body: JSON.stringify({ godina, mesec, isPratimChecked }),
      });
      if (!res.ok) throw new Error("Greška u mrežnom zahtevu");
      const data = await res.json();

      const mapaBroja = {};
      const mapaSvih = {};
      data.forEach((d) => {
        mapaBroja[d.datum] = d.dogadjaji.length;
        mapaSvih[d.datum] = d.dogadjaji;
      });
      setDogadjajiPoDanu(mapaBroja);
      setSviDogadjaji(mapaSvih);
    } catch (err) {
      console.error("Greška pri učitavanju događaja", err);
      setDogadjajiPoDanu({});
      setSviDogadjaji({});
    }
  }, [currentMonth, isPratimChecked]);

  useEffect(() => { fetchMesec(); }, [fetchMesec]);

  useEffect(() => {
    const onFocus = () => fetchMesec();
    const onVisible = () => { if (document.visibilityState === "visible") fetchMesec(); };
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [fetchMesec]);

  const handlePreviousMonth = () => {
    setCurrentMonth(subMonths(currentMonth, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(addMonths(currentMonth, 1));
  };
  
  const handleDateChange = (e) => {
      const newDate = new Date(e.target.value);
      if (!isNaN(newDate)) {
        setCurrentMonth(newDate);
        setShowDatePicker(false);
      }
  };

  const generateCalendarDays = (date) => {
    const start = startOfWeek(startOfMonth(date), { locale: srLatn });
    const end = endOfWeek(endOfMonth(date), { locale: srLatn });
    const days = [];
    let day = start;

    while (day <= end) {
      days.push(day);
      day = addDays(day, 1);
    }
    return days;
  };

  const calendarDays = generateCalendarDays(currentMonth);

  const handleDanKlik = (danStr) => {
    setIzabraniDan(danStr);
  };

  return (
    <div id="kalendar">
      <div id="kalendar-header">
        <button className="mesec-dugme" onClick={handlePreviousMonth}>
          ⬅ Prethodni
        </button>
        {showDatePicker ? (
          <input
            type="month"
            value={format(currentMonth, "yyyy-MM")}
            onChange={handleDateChange}
            onBlur={() => setShowDatePicker(false)}
            autoFocus
            className="kalendar-naslov-input"
          />
        ) : (
          <h2 id="kalendar-naslov" onClick={() => setShowDatePicker(true)}>
            {toTitleCase(format(currentMonth, "MMMM yyyy", { locale: srLatn }))}
          </h2>
        )}
        <button className="mesec-dugme" onClick={handleNextMonth}>
          Sledeći ➡
        </button>
      </div>
      
      <div id="kalendar-filter">
        <label className="toggle">
          <input
            type="checkbox"
            checked={isPratimChecked}
            onChange={() => setIsPratimChecked(!isPratimChecked)}
            aria-label="Prikaži samo događaje od korisnika koje pratim"
          />
          <span className="tgl-track" aria-hidden="true">
            <span className="tgl-thumb" />
          </span>
          <span className="tgl-text">Prikaži samo događaje od korisnika koje pratim</span>
        </label>
      </div>

      <div id="kalendar-grid">
        {["Ned", "Pon", "Uto", "Sre", "Čet", "Pet", "Sub"].map((dan) => (
          <div key={dan} className="kalendar-dan-naslov">
            {dan}
          </div>
        ))}

        {calendarDays.map((dan) => {
          const danStr = format(dan, "yyyy-MM-dd");
          const brojDogadjaja = dogadjajiPoDanu?.[danStr] ?? 0;
          const jeAktivanMesec = isSameMonth(dan, currentMonth);
          const trebaBojiti = brojDogadjaja > 0;
          const jeIzabraniDan = danStr === izabraniDan;
          const jeDanas = isToday(dan);

          return (
            <div
              key={danStr}
              className={`kalendar-dan ${
                !jeAktivanMesec ? "drugi-mesec" : ""
              } ${jeIzabraniDan ? "izabrani-dan" : ""} ${jeDanas ? "danas" : ""}`}
              style={{
                backgroundColor: trebaBojiti
                  ? bojaPoBrojuFiksno(brojDogadjaja)
                  : "transparent",
                cursor: "pointer",
              }}
              title={`${brojDogadjaja} događaja`}
              aria-selected={jeIzabraniDan}
              aria-current={jeDanas ? 'date' : undefined}
              onClick={() => handleDanKlik(danStr)}
            >
              {format(dan, "d")}
              {brojDogadjaja > 0 && (
                <div className="broj-dogadjaja">{brojDogadjaja}</div>
              )}
            </div>
          );
        })}
      </div>

      {izabraniDan && sviDogadjaji[izabraniDan] && (
        <div id="dogadjaji-lista">
          <h3>Događaji za {toTitleCase(format(new Date(izabraniDan), "d. MMMM yyyy.", { locale: srLatn }))}</h3>
          <div id="dogadjaji-klik-kalendar">
            {sviDogadjaji[izabraniDan].map((dogadjaj, index) => {
              const prvaSesija = dogadjaj.sesija;
              const datumDetalj = prvaSesija
                ? new Date(prvaSesija.datumPocetka.slice(0, 10)).toLocaleDateString(
                    "sr-Latn-RS",
                    {
                      day: "2-digit",
                      month: "2-digit",
                    }
                  )
                : "";

              const datum = prvaSesija
                ? new Date(prvaSesija.datumPocetka.slice(0, 10)).toLocaleDateString(
                    "sr-Latn-RS",
                    {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    }
                  )
                : "";
              return (
                <EventCard
                  key={index}
                  id={dogadjaj.id}
                  image={
                    dogadjaj.slika
                      ? `data:image/jpeg;base64,${dogadjaj.slika}`
                      : undefined
                  }
                  title={dogadjaj.naziv || "Naziv događaja"}
                  date={datum}
                  tip={dogadjaj.kategorija || "Tip"}
                  lokacija={dogadjaj.lokacija || "Lokacija"}
                  datumDetalj={datumDetalj}
                  cena={dogadjaj.karta?.cena || "Besplatno"}
                  onClickFun={()=>navigate(`/dogadjaj/${dogadjaj.id}`)}
                />
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default KalendarKomponenta;