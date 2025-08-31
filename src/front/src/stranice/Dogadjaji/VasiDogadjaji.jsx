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
import Footer from "../../komponente/Footer";
import Loader, { CenteredLoader } from "../../komponente/Loader";
import { FaUserPlus, FaUserMinus,FaPencilAlt  } from 'react-icons/fa';
import config from "../../config";
const categoryMap = {
    "Kultura": ["Koncerti", "Predstave", "Izložbe", "Filmske projekcije", "Festival"],
    "Edukacija": ["Radionice", "Konferencije", "Predavanja", "Kursevi", "Meetupi"],
    "Drustveno": ["Protesti", "Volontiranje", "Eko akcije", "Humanitarni događaji", "Marševi"],
    "Rekreacija": ["Joga u parku", "Sportski turniri", "Planinarenje", "Fitness događaji"],
    "Zabava": ["Sajmovi", "Žurke", "Modne revije", "Degustacije"],
  };

const VasiDogadjaji = () => {

  const navigate = useNavigate();
  const [stranaUsluga,setStranaUsluga] = useState(1);
  const [nextPageUsluga,setUslugaPage] = useState(false);
  const [aktivnosti,setAkivnosti] = useState([]);
  const [usluge,setUsluge] = useState([]);
  const [dogadjajiKupljeni,setKupljene] = useState([]);

  const [showAktivnostiPopup, setShowAktivnostiPopup] = useState(false);
  const [stranaAktivnosti, setStranaAktivnosti] = useState(1);
  const [hasNextAktivnosti, setHasNextAktivnosti] = useState(false);
  const [popupAktivnosti, setPopupAktivnosti] = useState([]);
  const [loadingAktivnosti, setLoadingAktivnosti] = useState(false);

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
  useEffect(() => {
  const token = localStorage.getItem("token");
    fetch(`${config.baseURL}/api/DajKorisnikaParcijalno`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => res.json())
      .then((data) => {
        setJa({
          id: data.id,
          username: data.username,
          email: data.email,
          slika: data.slika,
        });
      })
      .catch((err) => {
        console.error("Greška prilikom dohvatanja korisnika:", err);
      });
  }, []);
    const [ja,setJa]=useState();
    const [dogadjaji, setDogadjaji] = useState([]);
    const [strana, setStrana] = useState(1);
    const velicinaStrane = 6;
    const [hasNextPage, setHasNextPage] = useState(false);
      useEffect(() => {
      const fetchDogadjaji = async () => {
        try {
          const token = localStorage.getItem("token");

          const res = await fetch(`${config.baseURL}/api/SaljiDogadjaje/filtrirani`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({
              korisnikId:ja.id,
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
    }, [ja]);

    useEffect(() => {
      const fetchDogadjaji = async () => {
        try {
          const token = localStorage.getItem("token");

          const res = await fetch(`${config.baseURL}/api/VratiParcijalnoUsluge`, {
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
          // Log and handle different shapes safely
          console.log('Usluge API odgovor:', data);
          const list = Array.isArray(data?.usluge)
            ? data.usluge
            : Array.isArray(data)
              ? data
              : Array.isArray(data?.items)
                ? data.items
                : [];
          setUsluge(list);
          setUslugaPage(Boolean(data?.hasNextPage));
        } catch (error) {
          console.error("Greška prilikom preuzimanja događaja:", error);
        }
      };

      fetchDogadjaji();
    }, [stranaUsluga]);


    const handleCategoryClick = (label) => {
      navigate("/dogadjaji", { state: { selectedCategories: categoryMap[label] } });
    };

     useEffect(() => {
          const fetchAktivnosti = async () => {
              try {
                const token = localStorage.getItem("token");

                const res = await fetch(`${config.baseURL}/api/Aktivnost/Poslednje`, {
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
                  case "Pracenja":
                    ikona = <FaUserPlus className="ikona"/>
                    break;
                  case "Otpracenja":
                    ikona = <FaUserMinus className="ikona"/>
                    break;
                  case "Izmena":
                    ikona = <FaPencilAlt className="ikona"/>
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
                
                
              } catch (error) {
                console.error("Greška prilikom preuzimanja aktivnosti:", error);
              }
           };

      fetchAktivnosti();
      
    }, []);


     useEffect(() => {
          const fetchKupljene = async () => {
              try {
                const token = localStorage.getItem("token");

                const res = await fetch(`${config.baseURL}/api/VratiKarte/Dogadjaji`, {
                  method: "GET",
                  headers: {
                    "Authorization": `Bearer ${token}`,
                  },
                });

                if (!res.ok) {
                  throw new Error("Neuspešan zahtev");
                }

                const data = await res.json();

                setKupljene(data);
                
              } catch (error) {
                console.error("Greška prilikom preuzimanja aktivnosti:", error);
              }
           };

      fetchKupljene();
      
    }, []);


    const sekcijaRefs = {
        aktivnosti: useRef(null),
        usluge: useRef(null),
        dogadjaji: useRef(null),
        kupljeni: useRef(null),
    };

    const skrolujDo = (ime) => {
        sekcijaRefs[ime].current?.scrollIntoView({ behavior: "smooth" });
    };

    const ikonice = {
    aktivnosti: <BiHistory />,
    usluge: <FaRegCalendarPlus />,
    dogadjaji: <MdEvent />,
    kupljeni: <FaTicketAlt />,
    };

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


  const idiLevo = (trenutnaStrana, setStrana) => {
    if (trenutnaStrana > 1) {
      setStrana(trenutnaStrana - 1);
    }
  };

  const idiDesno = (trenutnaStrana, setStrana, hasNextPage) => {
    if (hasNextPage) {
      setStrana(trenutnaStrana + 1);
    }
  };


  const fetchPopupAktivnosti = async (page) => {
    try {
      setLoadingAktivnosti(true);
  const token = localStorage.getItem("token");
      const res = await fetch(`${config.baseURL}/api/Aktivnost/Datum`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(page)
      });
      const data = await res.json();
      
      const mapped = data.aktivnosti.map((a) => {
        return {
          datum: a.datum,
          tekst: a.aktivnost
        };
      });
      setPopupAktivnosti(mapped);
      setHasNextAktivnosti(data.hasNextPage);
    } catch (error) {
      console.error("Greška prilikom fetch-a aktivnosti:", error);
    }
    finally {
      setLoadingAktivnosti(false);
    }
  };

  const otvoriPopup = () => {
    setStranaAktivnosti(1);
    fetchPopupAktivnosti(1);
    setShowAktivnostiPopup(true);
  };

  // Body scroll lock while popup is open
  useEffect(() => {
    if (showAktivnostiPopup) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => { document.body.style.overflow = prev; };
    }
  }, [showAktivnostiPopup]);

  // Close on Escape key
  useEffect(() => {
    if (!showAktivnostiPopup) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setShowAktivnostiPopup(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showAktivnostiPopup]);

  const idiLevoAktivnosti = () => {
    if (stranaAktivnosti > 1) {
      const nova = stranaAktivnosti - 1;
      setStranaAktivnosti(nova);
      fetchPopupAktivnosti(nova);
    }
  };

  const idiDesnoAktivnosti = () => {
    if (hasNextAktivnosti) {
      const nova = stranaAktivnosti + 1;
      setStranaAktivnosti(nova);
      fetchPopupAktivnosti(nova);
    }
  };


  return (
    <div className="vasi-dogadjaji">
        <HederLogovan/>
      <section className="hero-section reveal">
        <h1>Svi vaši događaji na jednom mestu</h1>
        <p>Organizujte, pratite i istražujte događaje koji vas inspirišu</p>
      </section>

    <div className="horizontalni-meni">
        {[ "dogadjaji", "usluge", "aktivnosti", "kupljeni"].map((ime) => (
          <button key={ime} onClick={() => skrolujDo(ime)} className={aktivnaSekcija === ime ? "aktivno" : "meni-dugme"}> {/*className={aktivnaSekcija === ime ? "aktivno" : ""}*/}
            <span className="ikonica">{ikonice[ime]}</span>
            <span className="tekst">
                {ime === "aktivnosti" ? "Aktivnosti" :
                ime === "usluge" ? "Moje usluge" :
                ime === "dogadjaji" ? "Moji događaji" :
                ime === "kupljeni" ? "Karte Dogadjaji" : "Nepoznato"
              }
            </span>
          </button>
        ))}
      </div>

      <section ref={sekcijaRefs.dogadjaji} data-id="dogadjaji" className="sekcija reveal">
        <h2> Moji događaji</h2>
            <div className="lista-sa-navigacijom">
             <p onClick={()=>idiLevo(strana,setStrana)}>‹</p>
            <div className="grid-karticaa">
              {dogadjaji.length > 0 && (
                dogadjaji.map((dogadjaj, i) => {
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

                  const cena = dogadjaj.karta?.cena ?? "Besplatno";

                  const imageBase64 = dogadjaj.slika
                    ? `data:image/jpeg;base64,${dogadjaj.slika}`
                    : undefined;

                  return (
                    <EventCard
                      key={i}
                      id={dogadjaj.id}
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
           <p onClick={()=>idiDesno(strana,setStrana,hasNextPage)}>›</p>
        </div>      
        <div className="center">
          <button className="dodaj-dugme" onClick={()=> navigate("/kreiraj-dogadjaj")}>+ Dodaj novi događaj</button>
        </div>
      </section>

      <section ref={sekcijaRefs.usluge} data-id="usluge" className="sekcija reveal">
        <h2> Moje usluge</h2>
        <div className="lista-sa-navigacijom">
          <p onClick={()=>idiLevo(stranaUsluga,setStranaUsluga)}>‹</p>
          <div className="grid-karticaa">
                {usluge && usluge.length > 0 ? (
                  usluge.map(usluga => (
                    <UslugaKartica key={usluga.id} usluga={usluga} />
                  ))
                ) : (
                  <div style={{textAlign:'center', color:'#555', padding:'16px'}}>Nema dostupnih usluga.</div>
                )}
          </div>
          <p onClick={()=>idiDesno(stranaUsluga,setStranaUsluga,nextPageUsluga)}>›</p>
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
        <div className="center">
          <button className="dodaj-dugme" onClick={otvoriPopup}>Pogledaj Aktivnosti</button>
        </div>
      </section>

       <section ref={sekcijaRefs.kupljeni} data-id="kupljeni" className="sekcija">
        <h2> Karte dogadjaji </h2>
         <div className="lista-sa-navigacijom">
          <p onClick={()=>idiLevo(stranaUsluga,setStranaUsluga)}>‹</p>
          <div className="grid-karticaa">
                {dogadjajiKupljeni.length > 0 && (
                dogadjajiKupljeni.map((dogadjaj, i) => {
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

                  const cena = dogadjaj.karta?.cena ?? "Besplatno";

                  const imageBase64 = dogadjaj.slika
                    ? `data:image/jpeg;base64,${dogadjaj.slika}`
                    : undefined;

                  return (
                    <EventCard
                      key={i}
                      id={dogadjaj.id}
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
          <p onClick={()=>idiDesno(stranaUsluga,setStranaUsluga,nextPageUsluga)}>›</p>
        </div>
         <div className="center">
          <button className="dodaj-dugme" onClick={()=> navigate("/dogadjaji")}>Poseti dogadjaje</button>
        </div>
      </section>
       {showAktivnostiPopup && (
        <div className="popup-backdrop" onClick={() => setShowAktivnostiPopup(false)}>
          <div className="popup-content-aktivnosti" onClick={(e) => e.stopPropagation()}>
            <div className="popup-header">
              <h2>Aktivnosti po datumu</h2>
              <button className="popup-close" aria-label="Zatvori" onClick={() => setShowAktivnostiPopup(false)}>×</button>
            </div>
            <div className={`lista-sa-navigacijomm${loadingAktivnosti ? ' loading' : ''}`}>
              <p onClick={idiLevoAktivnosti}>‹</p>
              {loadingAktivnosti ? (
                <div className="popup-loading">
                  <CenteredLoader text="Učitavanje aktivnosti…" minHeight={200} />
                </div>
              ) : (
                <div className="aktivnosti-lista">
                  {popupAktivnosti.map((a, i) => (
                    <div key={i} className="aktivnost-kartica">
                      <div className="aktivnost-levo">
                        <div className="datum">{a.datum}</div>
                        {a.ikona}
                      </div>
                      <div className="aktivnost-desno">{a.tekst}</div>
                    </div>
                  ))}
                </div>
              )}
              <p onClick={idiDesnoAktivnosti}>›</p>
            </div>
            <div className="popup-footer">Strana {stranaAktivnosti}</div>
            {/* Bottom close removed — use header X or backdrop click */}
          </div>
        </div>
      )}
    <Footer/>
    </div>
  );
};

export default VasiDogadjaji;





