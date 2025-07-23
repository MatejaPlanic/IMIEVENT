import React, { useRef, useEffect, useState } from "react";
import "./VasiDogadjaji.css";
import KupljenaKarta from '../../komponente/KupljenaKarta';
import HederLogovan from "../../komponente/HederLogovan";
import EventCard from "../PocetnaStrana/KarticaSaDogadjajem"
import { Link } from 'react-router-dom';
import { FaTicketAlt } from "react-icons/fa";
import { MdEvent } from "react-icons/md";
import { AiFillStar } from "react-icons/ai";
import { BiSearchAlt } from "react-icons/bi";
import { BiHistory } from "react-icons/bi";
import { AiOutlineStar } from "react-icons/ai";
import { FiActivity } from "react-icons/fi";
import koncerti from '../PocetnaStrana/slike/concert.jpg';
import javninastup from '../PocetnaStrana/slike/office.webp';
import sport from '../PocetnaStrana/slike/jokic.png';
import umetnost from '../PocetnaStrana/slike/slika1.png';
import planinarenje from '../PocetnaStrana/slike/tara.jpg';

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
        aktivnosti: useRef(null),
        karte: useRef(null),
        dogadjaji: useRef(null),
        interesovanja: useRef(null),
        istrazite: useRef(null),
    };

    const skrolujDo = (ime) => {
        sekcijaRefs[ime].current?.scrollIntoView({ behavior: "smooth" });
    };

    const ikonice = {
    aktivnosti: <BiHistory />,
    karte: <FaTicketAlt />,
    dogadjaji: <MdEvent />,
    interesovanja: <AiFillStar />,
    istrazite: <BiSearchAlt />
    };

    const aktivnosti = [
    {
        datum: "22. jul 2025.",
        ikona: <FaTicketAlt className="ikona" />,
        tekst: 'Kupili ste kartu za: "Koncert Elektronske muzike"',
    },
    {
        datum: "20. jul 2025.",
        ikona: <MdEvent className="ikona" />,
        tekst: 'Kreirali ste događaj: "Open Mic Night"',
    },
    {
        datum: "19. jul 2025.",
        ikona: <AiOutlineStar className="ikona" />,
        tekst: 'Dodali ste novo interesovanje: "Jazz muzika"',
    },
    {
        datum: "18. jul 2025.",
        ikona: <FiActivity className="ikona" />,
        tekst: 'Pogledali ste detalje događaja: "Filmsko veče"',
    },
    ];
    const elementiRef = useRef([]);

    useEffect(() => {
        const observer = new IntersectionObserver(
        (entries) =>
            entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("vidljivo");
            }
            }),
        { threshold: 0.1 }
        );

        elementiRef.current.forEach((el) => el && observer.observe(el));
    }, []);


    const categories = [
            { img: koncerti, label: 'Koncerti', path: '/dogadjaji' },
            { img: javninastup, label: 'Javni nastupi', path: '/dogadjaji' },
            { img: sport, label: 'Sport', path: '/dogadjaji' },
            { img: umetnost, label: 'Kultura', path: '/dogadjaji' },
            { img: planinarenje, label: 'Planinarenje', path: '/dogadjaji' },
          ];


    const [aktivnaSekcija, setAktivnaSekcija] = useState("aktivnosti");

    // Posmatraj sekcije koje ulaze u viewport
    useEffect(() => {
        const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
            if (entry.isIntersecting) {
                const id = entry.target.getAttribute("data-id");
                setAktivnaSekcija(id);
            }
            });
        },
        { threshold: 0.6 }
        );

        Object.entries(sekcijaRefs).forEach(([ime, ref]) => {
        if (ref.current) {
            observer.observe(ref.current);
        }
        });

        return () => observer.disconnect();
    }, []);

  return (
    <div className="vasi-dogadjaji">
        <HederLogovan/>
      <section className="hero-section reveal">
        <h1>Svi vaši događaji na jednom mestu</h1>
        <p>Organizujte, pratite i istražujte događaje koji vas inspirišu</p>
      </section>

    <div className="horizontalni-meni">
        {[ "dogadjaji", "karte", "aktivnosti", "interesovanja", "istrazite"].map((ime) => (
          <button key={ime} onClick={() => skrolujDo(ime)} className={aktivnaSekcija === ime ? "aktivno" : "meni-dugme"}> {/*className={aktivnaSekcija === ime ? "aktivno" : ""}*/}
            <span className="ikonica">{ikonice[ime]}</span>
            <span className="tekst">
                {ime === "aktivnosti" ? "Aktivnosti" :
                ime === "karte" ? "Moje karte" :
                ime === "dogadjaji" ? "Moji događaji" :
                ime === "interesovanja" ? "Interesovanja" :
                "Istražite"}
            </span>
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

      <section ref={sekcijaRefs.aktivnosti} data-id="aktivnosti" className="sekcija">
        <h2> Aktivnosti</h2>
        <div className="aktivnosti-lista">
            {aktivnosti.map((a, i) => (
            <div
                key={i}
                className="aktivnost-kartica"
                ref={(el) => (elementiRef.current[i] = el)}
            >
                <div className="aktivnost-levo">
                <div className="datum">{a.datum}</div>
                {a.ikona}
                </div>
                <div className="aktivnost-desno">{a.tekst}</div>
            </div>
            ))}
            </div>
      </section>

       <section ref={sekcijaRefs.interesovanja} data-id="interesovanja" className="sekcija">
        <h2> Interesovanja</h2>
        <div className="interesovanja">
            <button>Koncert</button>
            <button>Tehnologija</button>
            <button>Umetnost</button>
        </div>
        <div className="grid-karticaa">
            <EventCard/>
            <EventCard/>
            <EventCard/>
            <EventCard/>
        </div>
      </section>

      <section ref={sekcijaRefs.istrazite} data-id="istrazite" className="sekcija">
        <h2> Istražite</h2>
        <section>
        <div className="list-categories">
            {categories.map((cat, index) => (
            <Link to={cat.path} key={index} className="category-item">
                <img src={cat.img} alt={cat.label} />
                <div className="label">{cat.label}</div>
            </Link>
            ))}
        </div>
        </section>
        
      </section>
    </div>
  );
};

export default VasiDogadjaji;





