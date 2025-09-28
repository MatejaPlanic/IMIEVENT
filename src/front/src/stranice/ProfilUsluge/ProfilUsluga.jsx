import React, { useState, useEffect } from "react";
import "./ProfilUsluge.css";
import HederLogovan from "../../komponente/HederLogovan";
import Footer from "../../komponente/Footer";
import { useParams } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import koncert from "./concert.jpg";
import nalog from "./nalog.png";
import config from "../../config";
export default function ProfilUsluge() {
  const { id } = useParams();
  const [usluga, setUsluga] = useState();
  const [korisnik, setKorisnik] = useState();
  const [recenice, setRecenice] = useState([]);
  const navigate = useNavigate();
  // Ekstrakcija do 3 rečenice iz teksta
  function izvuciTriRecenice(tekst) {
    if (typeof tekst !== "string") return [];
    return tekst
      .split(".")
      .map((r) => r.trim())
      .filter((r) => r.length)
      .slice(0, 3);
  }

  // Fetch podataka o usluzi i korisniku
  useEffect(() => {
    const UzmiUsluguIKorisnika = async () => {
      try {
        const resUsluga = await fetch(
          `${config.baseURL}/api/VratiUslugu?id=${id}`
        );
        const dataUsluga = await resUsluga.json();
        setUsluga(dataUsluga);

        const resKorisnik = await fetch(
          `${config.baseURL}/api/VratiKorisnikaUsluga?idKorisnika=${dataUsluga.korisnikId}`
        );
        const dataKorisnik = await resKorisnik.json();
        setKorisnik(dataKorisnik);
        const opis = dataKorisnik.omeni || "";
        setRecenice(izvuciTriRecenice(opis));
      } catch (err) {
        console.error("Greška prilikom fetchovanja:", err);
      }
    };
    
    UzmiUsluguIKorisnika();
  }, [id]);

  return (
    <>
      <HederLogovan />

      <div className="ProfilUsluge ProfilUsluge--blue">
        <div className="Uslugaa">
          <div className="Usluga">
            <div className="Slikaklasa">
              <img
                src={
                  usluga?.slike?.[0]
                    ? `data:image/jpeg;base64,${usluga.slike[0]}`
                    : koncert
                }
                alt="Glavna slika"
                className="Slika"
              />
            </div>

            <div className="Ovojejako">
              <h2>{usluga?.naziv}</h2>
              <div className="Ovojejakoh5">
                <h5>{usluga?.opis}</h5>
              </div>
            </div>
          </div>
        </div>

        <div className="Podaci">
          <div className="Meni">
            {usluga?.nizCena?.map((cena, i) => (
              <div key={i} className="Karticazacene">
                <img
                  src={
                    usluga?.slike?.[i]
                      ? `data:image/jpeg;base64,${usluga.slike[0]}`
                      : koncert
                  }
                  alt="Cena slika"
                  className="slika"
                />
                <div className="opiscene">
                  <h6>{cena?.nazivUsluge}</h6>
                  <p>
                    {cena?.cenaUsluge} - {cena?.nacinNaplacivanja}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="ProfilKorisnika">
            <div className="BoxLevaStrana">
              <div id="slika">
                <img
                  src={
                    korisnik?.slika != null
                      ? `data:image/jpeg;base64,${korisnik.slika}`
                      : nalog
                  }
                  alt="Profil korisnika"
                  className="aa"
                  onClick={() => {
                    if (korisnik?.id) navigate(`/profilJavni/${korisnik.id}`);
                  }}
                />
              </div>
              <div className="manjestvari">
                <h3>
                  {korisnik?.id ? korisnik?.username : "Korisnik ne postoji"}
                </h3>
                <p>{korisnik?.zanimanje}</p>
              </div>
            </div>

            <div className="OpisKorisnika">
              {recenice.length === 0 ? (
                <p>Opis nije dostupan</p>
              ) : (
                recenice.map((r, i) => (
                  <div key={i} className="Opis">
                    {r}.
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="Zajedno">
            <div className="Galerija">
              <h2>Galerija</h2>
              <div className="slike">
                <div className="VelikaSlika">
                  <img
                    src={
                      usluga?.slike?.[0]
                        ? `data:image/jpeg;base64,${usluga.slike[0]}`
                        : koncert
                    }
                    alt="Galerija velika"
                    className="VelikaSlika1"
                  />
                </div>
                <div className="slika1manja">
                  {[1, 2].map((i) => (
                    <img
                      key={i}
                      src={
                        usluga?.slike?.[i]
                          ? `data:image/jpeg;base64,${usluga.slike[i]}`
                          : `data:image/jpeg;base64,${
                              usluga?.slike?.[usluga.slike.length - 1] ||
                              koncert
                            }`
                      }
                      alt={`Galerija ${i}`}
                      className="malaslika"
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="iznadTagovi">
              <div className="Tagovi">
                <h3>Kategorije</h3>
                <div className="tg">
                  {usluga?.kategorije?.map((kategorija, i) => (
                    <span key={i} id="tag">
                      {kategorija}
                    </span>
                  ))}
                </div>
              </div>

              <div className="opissire">
                <p>{usluga?.opis}</p>
                <p>{usluga?.lokacija}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </>
  );
}
