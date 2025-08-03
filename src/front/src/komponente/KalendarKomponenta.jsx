import React, { useState, useEffect } from "react";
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
import "./Kalendar.css";

import EventCard from "../stranice/PocetnaStrana/KarticaSaDogadjajem";

const KalendarKomponenta = () => {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [dogadjajiPoDanu, setDogadjajiPoDanu] = useState({}); 
  const [sviDogadjaji, setSviDogadjaji] = useState({}); 
  const [izabraniDan, setIzabraniDan] = useState(null); 
  const navigate = useNavigate();
  const pragovi = [0, 1, 3, 5, 7];
  const boje = [
    "transparent",
    "rgba(59, 130, 246, 0.2)",
    "rgba(59, 130, 246, 0.4)",
    "rgba(59, 130, 246, 0.7)",
    "rgba(59, 130, 246, 1)",
  ];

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

  useEffect(() => {
    const godina = currentMonth.getFullYear();
    const mesec = currentMonth.getMonth() + 1;

    fetch("http://localhost:5167/api/DodajDatume/Mesec", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ godina, mesec }),
    })
      .then((res) => {
        if (!res.ok) throw new Error("Greška u mrežnom zahtevu");
        return res.json();
      })
      .then((data) => {
        const mapaBroja = {};
        const mapaSvih = {};
        data.forEach((d) => {
          mapaBroja[d.datum] = d.dogadjaji.length;
          mapaSvih[d.datum] = d.dogadjaji;
        });
        setDogadjajiPoDanu(mapaBroja);
        setSviDogadjaji(mapaSvih);
        setIzabraniDan(null);
      })
      .catch((err) => {
        console.error("Greška pri učitavanju događaja", err);
        setDogadjajiPoDanu({});
        setSviDogadjaji({});
        setIzabraniDan(null);
      });
  }, [currentMonth]);

  const handlePreviousMonth = () => {
    setCurrentMonth(subMonths(currentMonth, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(addMonths(currentMonth, 1));
  };

  const generateCalendarDays = (date) => {
    const start = startOfWeek(startOfMonth(date), { weekStartsOn: 0 });
    const end = endOfWeek(endOfMonth(date), { weekStartsOn: 0 });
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
    if (izabraniDan === danStr) {
      setIzabraniDan(null);
    } else {
      setIzabraniDan(danStr);
    }
  };

  return (
    <div id="kalendar">
      <div id="kalendar-legend">
        <span>Legenda: </span>
        {pragovi.slice(1).map((p, i) => (
          <span
            key={p}
            className="legend-boja"
            style={{ backgroundColor: boje[i + 1] }}
          >
            {p}
          </span>
        ))}
        <span
          className="legend-boja"
          style={{ backgroundColor: boje[boje.length - 1] }}
        >
          {`${pragovi[pragovi.length - 1]}+`}
        </span>
      </div>

      <div id="kalendar-header">
        <button className="mesec-dugme" onClick={handlePreviousMonth}>
          ⬅ Prethodni
        </button>
        <h2 id="kalendar-naslov">{format(currentMonth, "MMMM yyyy")}</h2>
        <button className="mesec-dugme" onClick={handleNextMonth}>
          Sledeći ➡
        </button>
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
          const jeDanas = isToday(dan);
          const trebaBojiti = brojDogadjaja > 0;

          return (
            <div
              key={danStr}
              className={`kalendar-dan ${
                !jeAktivanMesec ? "drugi-mesec" : ""
              } ${jeDanas ? "danas" : ""}`}
              style={{
                backgroundColor: trebaBojiti
                  ? bojaPoBrojuFiksno(brojDogadjaja)
                  : "transparent",
                cursor: "pointer",
              }}
              title={`${brojDogadjaja} događaja`}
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
          <h3>Događaji za {format(new Date(izabraniDan), "d. MMMM yyyy.")}</h3>
          <div id="dogadjaji-klik-kalendar">
            {sviDogadjaji[izabraniDan].map((dogadjaj, index) => {
              const prvaSesija = dogadjaj.sesija;
              const datumDetalj = prvaSesija
                ? new Date(prvaSesija.datumPocetka.slice(0, 10)).toLocaleDateString(
                    "sr-RS",
                    {
                      day: "2-digit",
                      month: "2-digit",
                    }
                  )
                : "";

              const datum = prvaSesija
                ? new Date(prvaSesija.datumPocetka.slice(0, 10)).toLocaleDateString(
                    "sr-RS",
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
                  cena={dogadjaj.karta.cena || "Besplatno"}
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
