import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import "./DogadjajKlik.css";
import HederLogovan from "../../komponente/HederLogovan";
import Footer from "../../komponente/Footer";

function DogadjajKlik() {
  const [organizator, setOrganizator] = useState(null);
  const { id } = useParams();
  const [dogadjaj, setDogadjaj] = useState(null);

  useEffect(() => {
    const fetchOrganizator = async () => {
      try {
        const res = await fetch("http://localhost:5167/api/VratiKorisnikaId", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + localStorage.getItem("token"),
          },
          body: JSON.stringify(dogadjaj.korisnikId),
        });
        if (!res.ok) throw new Error("Greška prilikom dohvatanja korisnika");
        const data = await res.json();
        setOrganizator(data);
      } catch (err) {
        console.error("Greška organizator:", err);
      }
    };

    if (dogadjaj?.korisnikId) fetchOrganizator();
  }, [dogadjaj?.korisnikId]);

  useEffect(() => {
    const fetchDogadjaj = async () => {
      try {
        const res = await fetch(`http://localhost:5167/api/VratiDogadjajId/${id}`);
        if (!res.ok) throw new Error("Greška u odgovoru sa servera");
        const data = await res.json();
        setDogadjaj(data);
      } catch (err) {
        console.error("Greška prilikom učitavanja događaja:", err);
      }
    };
    if (id) fetchDogadjaj();
  }, [id]);

  if (!dogadjaj) return <p>Učitavanje...</p>;

  return (
    <div className="app-root">
      <HederLogovan />
      <div className="sadrzaj">
        <div className="dogadjaj-container">
          <div className="slike-grid">
            {dogadjaj.slike?.length === 1 && (
              <img
                className="slika-solo"
                src={`data:image/jpeg;base64,${dogadjaj.slike[0]}`}
                alt="Dogadjaj"
              />
            )}
            {dogadjaj.slike?.length === 2 &&
              dogadjaj.slike.map((slika, i) => (
                <img
                  key={i}
                  className="slika-duo"
                  src={`data:image/jpeg;base64,${slika}`}
                  alt={`Slika ${i}`}
                />
              ))}
            {dogadjaj.slike?.length >= 3 &&
              dogadjaj.slike.slice(0, 3).map((slika, i) => (
                <img
                  key={i}
                  className="slika-grid-item"
                  src={`data:image/jpeg;base64,${slika}`}
                  alt={`Slika ${i}`}
                />
              ))}
          </div>

          <h1>{dogadjaj.naziv}</h1>
          <p className="podnaslov">
            Pridružite nam se u gradu {dogadjaj.lokacija}
          </p>

          <div className="opis-box">
            <p>{dogadjaj.opis}</p>
          </div>

          
          <div className="info-grupa">
            <div className="info-blok-levo">
              <h3>Organizatori</h3>
              {organizator ? (
                <div className="organizator-box">
                  <img
                    src={`data:image/jpeg;base64,${organizator.slika}`}
                    alt="Organizator"
                    className="organizator-slika"
                  />
                  <div>
                    <p>{organizator.username}</p>
                    <button className="zaprati-btn">+ Zaprati</button>
                  </div>
                </div>
              ) : (
                <span className="badge">Učitavanje...</span>
              )}

              <div className="lokacija-blok" style={{ marginTop: "1.5rem" }}>
                <h3>Lokacija</h3>
                <p>{dogadjaj.lokacija}</p>
              </div>
            </div>

            <div className="info-blok-desno">
              <h3>Datum i Vreme</h3>
              {dogadjaj.sesije?.length > 0 && (
                <p>
                  {new Date(dogadjaj.sesije[0].datum).toLocaleDateString()} <br />
                  {dogadjaj.sesije[0].vremePocetka} - {dogadjaj.sesije[0].vremeKraja}
                </p>
              )}

              {dogadjaj.usluge?.length > 0 && (
                <div className="usluge-blok" style={{ marginTop: "1.5rem" }}>
                  <h3>Unajmljene usluge</h3>
                  {dogadjaj.usluge.map((usluga, idx) => (
                    <div key={idx} className="usluga-kartica">
                      {usluga.Slike?.length > 0 && (
                        <img
                          src={`data:image/jpeg;base64,${usluga.Slike[0]}`}
                          alt={usluga.naziv}
                        />
                      )}
                      <div className="usluga-info">
                        <h4>
                          {usluga.izabraniPaket?.nazivUsluge || usluga.naziv}
                        </h4>
                        <p className="usluga-opis">{usluga.opis}</p>
                        <p className="usluga-lokacija">
                          <strong>Lokacija:</strong> {usluga.lokacija}
                        </p>
                        <p className="usluga-cena">
                          {usluga.izabraniPaket?.cenaUsluge} RSD /{" "}
                          {usluga.izabraniPaket?.nacinNaplacivanja}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="karte-blok">
            <h3>Karte</h3>
            {dogadjaj.karte?.length > 0 ? (
              dogadjaj.karte.every((k) => k.besplatna) ? (
                <div className="karta-besplatna">Ovaj događaj je besplatan.</div>
              ) : (
                dogadjaj.karte.map((karta, idx) => (
                  <div key={idx} className="karta-red">
                    <span>{karta.naziv || "Karta"}</span>
                    <span>{karta.cena} RSD</span>
                    <button className="dodaj-korpa">Dodaj u korpu</button>
                  </div>
                ))
              )
            ) : (
              <p>Nema dostupnih karata</p>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}

export default DogadjajKlik;
