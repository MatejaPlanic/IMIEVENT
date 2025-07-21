import React, { useRef, useEffect, useState } from "react";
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

    const sekcijaRefs = {
        nalog: useRef(null),
        karte: useRef(null),
        dogadjaji: useRef(null),
        interesovanja: useRef(null),
        istrazite: useRef(null),
    };

    const skrolujDo = (ime) => {
        sekcijaRefs[ime].current?.scrollIntoView({ behavior: "smooth" });
    };

    // const [aktivnaSekcija, setAktivnaSekcija] = useState("nalog");

    // // Posmatraj sekcije koje ulaze u viewport
    // useEffect(() => {
    //     const observer = new IntersectionObserver(
    //     (entries) => {
    //         entries.forEach((entry) => {
    //         if (entry.isIntersecting) {
    //             const id = entry.target.getAttribute("data-id");
    //             setAktivnaSekcija(id);
    //         }
    //         });
    //     },
    //     { threshold: 0.6 }
    //     );

    //     Object.entries(sekcijaRefs).forEach(([ime, ref]) => {
    //     if (ref.current) {
    //         observer.observe(ref.current);
    //     }
    //     });

    //     return () => observer.disconnect();
    // }, []);

  return (
    <div className="vasi-dogadjaji">
        <HederLogovan/>
      <section className="hero-section reveal">
        <h1>Dobrodošli nazad</h1>
        <p>Pregled događaja koje ste kreirali i karata za nadolazeće događaje.</p>
      </section>

    <div className="horizontalni-meni">
        {[ "dogadjaji", "karte", "nalog", "interesovanja", "istrazite"].map((ime) => (
          <button key={ime} onClick={() => skrolujDo(ime)} > {/*className={aktivnaSekcija === ime ? "aktivno" : ""}*/}
            {ime === "nalog" ? "👤 Moj nalog" :
             ime === "karte" ? "🎟 Moje karte" :
             ime === "dogadjaji" ? "🎤 Moji događaji" :
             ime === "interesovanja" ? "⭐ Interesovanja" :
             "🔍 Istražite"}
          </button>
        ))}
      </div>

      <section ref={sekcijaRefs.dogadjaji} data-id="dogadjaji" className="sekcija reveal">
        <h2> Moji događaji</h2>
        <div className="grid-karticaa">
            <EventCard/>
            <EventCard/>
            <EventCard/>
            <EventCard/>
        </div>
        <div className="center">
          <button className="dodaj-dugme">+ Dodaj novi događaj</button>
        </div>
      </section>

      <section ref={sekcijaRefs.karte} data-id="karte" className="sekcija reveal">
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

      <section ref={sekcijaRefs.nalog} data-id="nalog" className="sekcija">
        <h2>👤 Moj nalog</h2>
        <p>Informacije o korisniku, podešavanja itd.</p>
      </section>

       <section ref={sekcijaRefs.interesovanja} data-id="interesovanja" className="sekcija">
        <h2>⭐ Interesovanja</h2>
        <p>Lista interesovanja korisnika (npr. muzika, sport...)</p>
      </section>

      <section ref={sekcijaRefs.istrazite} data-id="istrazite" className="sekcija">
        <h2>🔍 Istražite</h2>
        <p>Preporuke za događaje, novi trendovi, itd.</p>
      </section>
    </div>
  );
};

export default VasiDogadjaji;





