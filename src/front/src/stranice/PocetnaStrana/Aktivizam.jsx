import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import KarticaSaDogadjajem from "./KarticaSaDogadjajem";
import "./Aktivizam.css";

export default function Aktivizam() {
  const navigate = useNavigate();

  // Static demo events per sekcija
  const statDogadjaji1 = useMemo(() => ([
    { id: "s1", naziv: "Koncert: Blue Waves", datum: "12. oktobar 2025.", datumDetalj: "12.10.", lokacija: "Beograd", tip: "Koncert", cena: 1200 },
    { id: "s2", naziv: "Festival Ulične Umetnosti", datum: "20. oktobar 2025.", datumDetalj: "20.10.", lokacija: "Novi Sad", tip: "Festival", cena: 0 },
    { id: "s3", naziv: "Standup Veče", datum: "05. novembar 2025.", datumDetalj: "05.11.", lokacija: "Niš", tip: "Standup", cena: 800 },
    { id: "s4", naziv: "Jazz Night", datum: "15. novembar 2025.", datumDetalj: "15.11.", lokacija: "Kragujevac", tip: "Koncert", cena: 1500 },
    { id: "s5", naziv: "Karaoke Party", datum: "22. novembar 2025.", datumDetalj: "22.11.", lokacija: "Beograd", tip: "Karaoke", cena: 300 },
    { id: "s6", naziv: "Filmsko Veče", datum: "28. novembar 2025.", datumDetalj: "28.11.", lokacija: "Beograd", tip: "Film", cena: 600 },
  ]), []);

  const statDogadjaji2 = useMemo(() => ([
    { id: "t1", naziv: "Turnir u Odbojci", datum: "10. oktobar 2025.", datumDetalj: "10.10.", lokacija: "Subotica", tip: "Turnir", cena: 0 },
    { id: "t2", naziv: "Planinarska Tura", datum: "18. oktobar 2025.", datumDetalj: "18.10.", lokacija: "Tara", tip: "Planinarenje", cena: 0 },
    { id: "t3", naziv: "Utakmica: Derbi", datum: "01. novembar 2025.", datumDetalj: "01.11.", lokacija: "Beograd", tip: "Utakmica", cena: 1200 },
    { id: "t4", naziv: "Rekreativni Maraton", datum: "12. novembar 2025.", datumDetalj: "12.11.", lokacija: "Novi Sad", tip: "Trke", cena: 0 },
    { id: "t5", naziv: "Jutarnji Fitnes", datum: "19. novembar 2025.", datumDetalj: "19.11.", lokacija: "Zrenjanin", tip: "Rekreacija", cena: 0 },
    { id: "t6", naziv: "Basket 3x3", datum: "26. novembar 2025.", datumDetalj: "26.11.", lokacija: "Niš", tip: "Turnir", cena: 0 },
  ]), []);

  const statDogadjaji3 = useMemo(() => ([
    { id: "e1", naziv: "Konferencija IT", datum: "09. oktobar 2025.", datumDetalj: "09.10.", lokacija: "Beograd", tip: "Konferencija", cena: 0 },
    { id: "e2", naziv: "Radionica UX Dizajna", datum: "21. oktobar 2025.", datumDetalj: "21.10.", lokacija: "Novi Sad", tip: "Radionica", cena: 0 },
    { id: "e3", naziv: "Seminar Bezbednosti", datum: "07. novembar 2025.", datumDetalj: "07.11.", lokacija: "Niš", tip: "Seminar", cena: 0 },
    { id: "e4", naziv: "Meetup Frontend", datum: "16. novembar 2025.", datumDetalj: "16.11.", lokacija: "Beograd", tip: "Meetup", cena: 0 },
    { id: "e5", naziv: "Umrežavanje Startupa", datum: "23. novembar 2025.", datumDetalj: "23.11.", lokacija: "Beograd", tip: "Umrežavanje", cena: 0 },
    { id: "e6", naziv: "Volontiranje: Sadnja Drveća", datum: "30. novembar 2025.", datumDetalj: "30.11.", lokacija: "Novi Beograd", tip: "Volontiranje", cena: 0 },
  ]), []);

  // Responsive visible count
  const [visibleCount, setVisibleCount] = useState(6);
  useEffect(() => {
    const upd = () => {
      const w = window.innerWidth;
      if (w < 520) setVisibleCount(2);
      else if (w < 768) setVisibleCount(3);
      else if (w < 1024) setVisibleCount(4);
      else setVisibleCount(6);
    };
    upd();
    window.addEventListener("resize", upd);
    return () => window.removeEventListener("resize", upd);
  }, []);

  const handleClick = () => {
    navigate("/dogadjaji");
  };

  const renderDogadjaji = (naslov, lista) => (
    <div id="aktivizamdeo">
      <h3>
        Istražite <b>{naslov}</b>
      </h3>
      <div id="kartice">
        <p>‹</p>
        <div id="grid">
          {Array.isArray(lista) && lista.length > 0 ? (
            lista.slice(0, visibleCount).map((dogadjaj, index) => (
              <div className="Aktivizam" key={index}>
                <KarticaSaDogadjajem
                  id={dogadjaj.id}
                  image={undefined}
                  title={dogadjaj.naziv}
                  date={dogadjaj.datum}
                  tip={dogadjaj.tip}
                  lokacija={dogadjaj.lokacija}
                  datumDetalj={dogadjaj.datumDetalj}
                  cena={dogadjaj.cena === 0 ? "Besplatno" : `${dogadjaj.cena} RSD`}
                  onClickFun={handleClick}
                />
              </div>
            ))
          ) : (
            <div className="no-results">Nema događaja za datu kategoriju</div>
          )}
        </div>
        <p>›</p>
      </div>
    </div>
  );

  return (
    <div id="aktivizam">
      {renderDogadjaji("Muzika i Zabava", statDogadjaji1)}
      {renderDogadjaji("Sport i Rekreacija", statDogadjaji2)}
      {renderDogadjaji("Edukacija i Druženje", statDogadjaji3)}
    </div>
  );
}
