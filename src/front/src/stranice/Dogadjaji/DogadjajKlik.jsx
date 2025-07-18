import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import "./DogadjajKlik.css";

function DogadjajKlik() {
  const { id } = useParams();
  const [dogadjaj, setDogadjaj] = useState(null);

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
    <div className="dogadjaj-container">
      <div className="slike-grid">
        {dogadjaj.slike?.slice(0, 3).map((slika, index) => (
          <img key={index} src={`data:image/jpeg;base64,${slika}`} alt={`Slika ${index}`} />
        ))}
      </div>

      <h1>{dogadjaj.naziv}</h1>
      <p className="podnaslov">Pridružite nam se u {dogadjaj.lokacija}</p>

      <div className="info-grupa">
        <div>
          <h3>Organizatori</h3>
          <span className="badge">Studenti Kragujevca</span>
        </div>
        <div>
          <h3>Datum i Vreme</h3>
          {dogadjaj.sesije?.length > 0 && (
            <p>
              {new Date(dogadjaj.sesije[0].datum).toLocaleDateString()} <br />
              {dogadjaj.sesije[0].vremePocetka} - {dogadjaj.sesije[0].vremeKraja}
            </p>
          )}
        </div>
      </div>

      <div className="lokacija-blok">
        <h3>Lokacija</h3>
        <p>{dogadjaj.lokacija}</p>
      </div>

      <div className="opis-blok">
        <h3>Detaljan opis</h3>
        <p>{dogadjaj.opis || "Dodajemo više informacija uskoro."}</p>
      </div>

      <div className="kategorije-blok">
        <h3>Kategorije</h3>
        <div className="kategorije">
          <span className="badge">{dogadjaj.kategorija}</span>
        </div>
      </div>

      {dogadjaj.usluge?.length > 0 && (
        <div className="usluge-blok">
          <h3>Uključene usluge:</h3>
          {dogadjaj.usluge.map((usluga, idx) => (
            <div className="usluga-kartica" key={idx}>
              <img src={`data:image/jpeg;base64,${usluga.slikeBase64?.[0]}`} alt="usluga" />
              <div className="usluga-info">
                <h4>{usluga.naziv}</h4>
                <p className="usluga-opis">Pogledajte više o resursu</p>
                <p className="usluga-cena">
                  {usluga.nizCena?.[0]?.cenaUsluge}RSD/{usluga.nizCena?.[0]?.nacinNaplacivanja}
                </p>
                {usluga.nizSesija?.[0] && (
                  <p className="usluga-vreme">
                    {new Date(usluga.nizSesija[0].datum).toLocaleDateString()}{" "}
                    {usluga.nizSesija[0].vremePocetno}h-{usluga.nizSesija[0].vremeKrajnje}h
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default DogadjajKlik;
