import React, { useRef, useEffect, useState } from "react";
import "./VasiDogadjaji.css";
import KupljenaKarta from '../../komponente/KupljenaKarta';
import HederLogovan from "../../komponente/HederLogovan";
import EventCard from "../PocetnaStrana/KarticaSaDogadjajem"
import { Link, useNavigate } from 'react-router-dom';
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
import { FaRegCalendarPlus } from "react-icons/fa6";
import UslugaKartica from "../../komponente/UslugaKartica";


const VasiDogadjaji = () => {
  const navigate = useNavigate();
  const [stranaUsluga,setStranaUsluga] = useState(1);
  const [nextPageUsluga,setUslugaPage] = useState(false);
  const [aktivnosti,setAkivnosti] = useState([]);
  const [usluge,setUsluge] = useState([]);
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

    const [dogadjaji, setDogadjaji] = useState([]);
    const [strana, setStrana] = useState(1);
    const velicinaStrane = 6;
    const [hasNextPage, setHasNextPage] = useState(false);
      useEffect(() => {
      const fetchDogadjaji = async () => {
        try {
          const token = sessionStorage.getItem("token");

          const res = await fetch("http://localhost:5167/api/SaljiDogadjaje/filtrirani", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({
              naziv: null,
              cenaDogadjaja: null,
              datumOd: null,
              datumDo: null,
              interesovanja: [],
              strana: strana,
              velicinaStrane: velicinaStrane
            })
          });

          const data = await res.json();
          setDogadjaji(data.dogadjaji);
          setHasNextPage(data.hasNextPage);
        } catch (error) {
          console.error("Greška prilikom preuzimanja događaja:", error);
        }
      };

      fetchDogadjaji();
    }, [strana]);

    useEffect(() => {
      const fetchDogadjaji = async () => {
        try {
          const token = sessionStorage.getItem("token");

          const res = await fetch("http://localhost:5167/api/VratiParcijalnoUsluge", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({
              strana: stranaUsluga,
              velicinaStrane: velicinaStrane
            })
          });

          const data = await res.json();
          setUsluge(data.usluge);
          setUslugaPage(data.hasNextPage);
        } catch (error) {
          console.error("Greška prilikom preuzimanja događaja:", error);
        }
      };

      fetchDogadjaji();
    }, [stranaUsluga]);

     useEffect(() => {
          const fetchAktivnosti = async () => {
              try {
                const token = sessionStorage.getItem("token");

                const res = await fetch("http://localhost:5167/api/Aktivnost/Poslednje", {
                  method: "GET",
                  headers: {
                    "Authorization": `Bearer ${token}`,
                  },
                });

                if (!res.ok) {
                  throw new Error("Neuspešan zahtev");
                }

                const data = await res.json();
                const mapped = data.map((a) => {
                let ikona;
                let tekst = a.aktivnost;

                switch (a.tip) {
                  case "Kupovina":
                    ikona = <FaTicketAlt className="ikona" />;
                    break;
                  case "Pregled":
                    ikona = <FiActivity className="ikona" />;
                    break;
                  case "Kreiranje Dogadjaja":
                    ikona = <MdEvent className="ikona" />;
                    break;
                  case "Kreiranje Usluga":
                    ikona = <FaRegCalendarPlus className="ikona" />;
                    break;
                  default:
                    ikona = null;
                }

                return {
                  datum: a.datum,
                  ikona,
                  tekst,
                };
              });

                setAkivnosti(mapped);
                console.log("Poslednje aktivnosti:", data);
                
              } catch (error) {
                console.error("Greška prilikom preuzimanja aktivnosti:", error);
              }
           };

      fetchAktivnosti();
      
    }, []);



    const sekcijaRefs = {
        aktivnosti: useRef(null),
        usluge: useRef(null),
        dogadjaji: useRef(null),
        interesovanja: useRef(null),
        istrazite: useRef(null),
    };

    const skrolujDo = (ime) => {
        sekcijaRefs[ime].current?.scrollIntoView({ behavior: "smooth" });
    };

    const ikonice = {
    aktivnosti: <BiHistory />,
    usluge: <FaRegCalendarPlus />,
    dogadjaji: <MdEvent />,
    interesovanja: <AiFillStar />,
    istrazite: <BiSearchAlt />
    };

    // const aktivnosti = [
    // {
    //     datum: "22. jul 2025.",
    //     ikona: <FaTicketAlt className="ikona" />,
    //     tekst: 'Kupili ste kartu za: "Koncert Elektronske muzike"',
    // },
    // {
    //     datum: "20. jul 2025.",
    //     ikona: <MdEvent className="ikona" />,
    //     tekst: 'Kreirali ste događaj: "Open Mic Night"',
    // },
    // {
    //     datum: "19. jul 2025.",
    //     ikona: <FaRegCalendarPlus className="ikona" />,
    //     tekst: 'Kreirali ste uslugu: "Jazz muzika"',
    // },
    // {
    //     datum: "18. jul 2025.",
    //     ikona: <FiActivity className="ikona" />,
    //     tekst: 'Pogledali ste detalje događaja: "Filmsko veče"',
    // },
    // ];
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
        {[ "dogadjaji", "usluge", "aktivnosti", "interesovanja", "istrazite"].map((ime) => (
          <button key={ime} onClick={() => skrolujDo(ime)} className={aktivnaSekcija === ime ? "aktivno" : "meni-dugme"}> {/*className={aktivnaSekcija === ime ? "aktivno" : ""}*/}
            <span className="ikonica">{ikonice[ime]}</span>
            <span className="tekst">
                {ime === "aktivnosti" ? "Aktivnosti" :
                ime === "usluge" ? "Moje usluge" :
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
              {dogadjaji.length > 0 && (
                dogadjaji.map((dogadjaj, i) => {
                  const prvaSesija = dogadjaj.sesija;
                  const datumDetalj = prvaSesija
                    ? new Date(prvaSesija.datum).toLocaleDateString("sr-RS", {
                        day: "2-digit",
                        month: "2-digit",
                      })
                    : "";

                  const datum = prvaSesija
                    ? new Date(prvaSesija.datum).toLocaleDateString("sr-RS", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })
                    : "";

                  const cena = dogadjaj.karta?.cena ?? "Besplatno";

                  const imageBase64 = dogadjaj.slika
                    ? `data:image/jpeg;base64,${dogadjaj.slika}`
                    : undefined;

                  return (
                    <EventCard
                      key={i}
                      title={dogadjaj.naziv ? dogadjaj.naziv : "Dogadjaj"}
                      tip={dogadjaj.kategorija}
                      lokacija={dogadjaj.lokacija}
                      date={datum}
                      datumDetalj={datumDetalj}
                      cena={cena}
                      image={imageBase64}
                      onClickFun={() => navigate(`/dogadjaj/${dogadjaj.id}`)}
                    />
                  );
                })
              )}
            </div>

        <div className="center">
          <button className="dodaj-dugme" onClick={()=> navigate("/kreiraj-dogadjaj")}>+ Dodaj novi događaj</button>
        </div>
      </section>

      <section ref={sekcijaRefs.usluge} data-id="usluge" className="sekcija reveal">
        <h2> Moje usluge</h2>
        <div className="grid-karticaa">
              {usluge.map(usluga => {
          
          
                  return(
          <UslugaKartica key={usluga.id} usluga={usluga} />
                  );
          })}
        </div>
         <div className="center">
          <button className="dodaj-dugme" onClick={()=> navigate("/usluge")}>+ Dodaj novu uslugu</button>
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





