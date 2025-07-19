// import HederLogovan from "../../komponente/HederLogovan";
// import KupljenaKarta from '../../komponente/KupljenaKarta';

// function VasiDogadjaji(){

//     return(
//         <>
//         <HederLogovan/>
        


//         </>
//     );

// }
// export default VasiDogadjaji;

import React, { useEffect } from "react";
import "./VasiDogadjaji.css";
import KupljenaKarta from '../../komponente/KupljenaKarta';
import HederLogovan from "../../komponente/HederLogovan";
import EventCard from "../PocetnaStrana/KarticaSaDogadjajem"
// import Karta from "../komponente/Karta";

const VasiDogadjaji = () => {
  useEffect(() => {
    const elements = document.querySelectorAll(".reveal");

    const revealOnScroll = () => {
      for (let el of elements) {
        const top = el.getBoundingClientRect().top;
        const windowHeight = window.innerHeight;
        if (top < windowHeight - 100) {
          el.classList.add("active");
        }
      }
    };

    window.addEventListener("scroll", revealOnScroll);
    revealOnScroll();

    return () => window.removeEventListener("scroll", revealOnScroll);
  }, []);

  const dogadjaji = [
    { id: 1, naziv: "Festival Svetlosti", datum: "2025-08-20", lokacija: "Beograd" },
    { id: 2, naziv: "IT Konferencija", datum: "2025-09-10", lokacija: "Novi Sad" },
  ];

  const karte = [
    { id: 1, naziv: "Rock koncert", datum: "2025-08-05", sediste: "A12", mesto: "Niš" },
    { id: 2, naziv: "Stand-up", datum: "2025-08-22", sediste: "C3", mesto: "Zrenjanin" },
  ];

  return (
    <div className="vasi-dogadjaji">
        <HederLogovan/>
      <section className="hero-section reveal">
        <h1>Dobrodošli nazad</h1>
        <p>Pregled događaja koje ste kreirali i karata za nadolazeće događaje.</p>
      </section>

     

      <section className="sekcija reveal">
        <h2> Moji događaji</h2>
        <div className="grid-karticaa">
            <EventCard/>
            <EventCard/>
            <EventCard/>
            <EventCard/>
          {/* {dogadjaji.map((d) => (
            <Karta key={d.id} {...d} />
          ))} */}
        </div>
        <div className="center">
          <button className="dodaj-dugme">+ Dodaj novi događaj</button>
        </div>
      </section>

      <section className="sekcija reveal">
        <h2> Moje karte</h2>
        <div className="grid-kartica">
          <KupljenaKarta
            ime="Mateja Planić"
            brojNarudzbenice="CLD09738PL"
            datum="15. Novembar 2023"
            vreme="21:00 h"
            sediste="23"
            sektor="Zapadni"
          />
          <KupljenaKarta
            ime="Mateja Planić"
            brojNarudzbenice="CLD09738PL"
            datum="15. Novembar 2023"
            vreme="21:00 h"
            sediste="23"
            sektor="Zapadni"
          />
          <KupljenaKarta
            ime="Mateja Planić"
            brojNarudzbenice="CLD09738PL"
            datum="15. Novembar 2023"
            vreme="21:00 h"
            sediste="23"
            sektor="Zapadni"
          />
        </div>
      </section>

       <section className="sekcija reveal">
        <h2> Istražite</h2>
        
      </section>
    </div>
  );
};

export default VasiDogadjaji;





