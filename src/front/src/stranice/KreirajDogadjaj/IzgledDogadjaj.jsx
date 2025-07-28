import Footer from "../../komponente/Footer";
import HederLogovan from "../../komponente/HederLogovan";
import React, { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDogadjaj } from "./DogadjajContext";
import "./IzgledDogadjaj.css";

import PrikazDogadjajMape from "./PrikazDogadjajMape";

export default function IzgledDogadjaj() {
  const fileInput = useRef();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { dogadjaj, setDogadjaj } = useDogadjaj();
  function todayString() {
    const d = new Date();
    return d.toISOString().split("T")[0]; 
  }

  function base64ToFile(base64String, filename) {
    const arr = base64String.split(',');
    const mime = arr[0].match(/:(.*?);/)[1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    return new File([u8arr], filename, { type: mime });
  }
  console.log("DOGADJAJ KOJI SE SALJE:", {
    ...dogadjaj,
    Mapa: dogadjaj.Mapa,   // mora da postoji!
  });
  const handleSave = async () => {
    setLoading(true);
    try {
      const formData = new FormData();

      // === OVDE UBACUJES Mapa: dogadjaj.Mapa! ===
      formData.append(
        "dogadjaj",
        JSON.stringify({
          ...dogadjaj,
          Mapa: dogadjaj.Mapa,   // <--- DODATO, ovo je KLJUČNO!
          Slike: undefined,
        })
      );
      dogadjaj.Slike?.forEach((slika, i) => {
        const isFullBase64 = slika.startsWith("data:");
        const fullBase64 = isFullBase64 ? slika : `data:image/jpeg;base64,${slika}`;
        const file = base64ToFile(fullBase64, `slika${i}.jpg`);
        formData.append("slike", file);
      });
      const res = await fetch("http://localhost:5167/api/PrimajDogadjaj", {
        method: "POST",
        headers: {
          Authorization: "Bearer " + sessionStorage.getItem("token"),
        },
        body: formData,
      });

      if (!res.ok) {
         alert("Greška pri čuvanju događaja.");
      } 
      const noviId = await res.text();
      
      await fetch("http://localhost:5167/api/Aktivnost", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + sessionStorage.getItem("token"),
      },
      body: JSON.stringify({
        Tip: "Kreiranje Dogadjaja",
        Aktinovst: `Kreirali ste događaj: ${dogadjaj.Naziv}`,
        datum: todayString(),
      }),
    });

      const preview =
      {
        Id: noviId,
        Kategorija:dogadjaj.Kategorija,
        Naziv: dogadjaj.Naziv,
        Sesije: dogadjaj.Sesije,
        Lokacija: dogadjaj.Lokacija,
        Karte: dogadjaj.Karte,
        Slike: dogadjaj.Slike,
      }
      const res2 = await fetch("http://localhost:5167/api/DodajDatume/Novi",{
        method: "POST",
        headers: {
            "Content-Type": "application/json",
          },
        body: JSON.stringify(preview),
      });

      if(!res2.ok)
      {
        alert("DOGADJAJ NIJE SACUVAN LEPO");
        return;
      }

      setDogadjaj({});
      navigate("/pocetna");
    } catch(err)
    {
      console.log("GRESKAA",err);
    }
    finally {
    setLoading(false);
  }
  };

  return (
    <div className="app-root">
      <HederLogovan />
      <div className="sadrzaj">
        <div id="izlged-dogadjajbg">
          <div id="izlged-content">
            <div id="izgled-title-row">
              <button id="izgled-back" onClick={() => navigate(-1)}>
                &larr;
              </button>
              <h1 id="izgled-title">Kreiraj svoj događaj</h1>
            </div>

            <div className="event-preview-section">
              <label className="event-preview-label">Naziv događaja:</label>
              <p>{dogadjaj.Naziv || "Nije uneto"}</p>
            </div>

           <div className="event-preview-section">
              <label className="event-preview-label">Kategorija:</label>
              <p>
                {Array.isArray(dogadjaj.Kategorija) && dogadjaj.Kategorija.length > 0
                  ? dogadjaj.Kategorija.join(", ")
                  : "Nije uneto"}
              </p>
            </div>

            <div className="event-preview-section">
              <label className="event-preview-label">Lokacija:</label>
              <p>{dogadjaj.Lokacija || "Nije uneto"}</p>
            </div>

            <div className="event-preview-section">
              <label className="event-preview-label">Opis:</label>
              <p>{dogadjaj.Opis || "Nije uneto"}</p>
            </div>

            {dogadjaj.Slike && dogadjaj.Slike.length > 0 && (
              <div className="event-preview-section">
                <label className="event-preview-label">Slike:</label>
                <div className="event-preview-gallery">
                  {dogadjaj.Slike.map((slika, i) => (
                    <img
                      key={i}
                      src={`data:image/jpeg;base64,${slika}`}
                      alt={`Slika ${i + 1}`}
                      className="event-preview-image"
                    />
                  ))}
                </div>
              </div>
            )}

            <div className="event-preview-section">
              <label className="event-preview-label">Sesije:</label>
              {dogadjaj.Sesije && dogadjaj.Sesije.length > 0 ? (
                <ul className="event-preview-sessions">
                  {dogadjaj.Sesije.map((sesija, i) => (
                    <li key={i}>
                      {sesija.Datum
                        ? new Date(sesija.Datum).toLocaleDateString()
                        : "N/A"}
                      : {sesija.VremePocetka || "N/A"} - {sesija.VremeKraja || "N/A"}
                    </li>
                  ))}
                </ul>
              ) : (
                <p>Nema unetih sesija.</p>
              )}
            </div>

            {dogadjaj.Usluge && dogadjaj.Usluge.length > 0 && (
              <div className="event-preview-section">
                <label className="event-preview-label">Usluge:</label>
                <div className="event-preview-services">
                  {dogadjaj.Usluge.map((usluga, i) => (
                    <div className="event-service-card" key={i}>
                      <img
                        className="event-preview-image"
                        src={`data:image/jpeg;base64,${usluga.slike[0]}`}
                        alt={usluga.naziv || "Usluga"}
                      />
                      <div className="event-service-info">
                        <h4>{usluga.naziv}</h4>
                        <p>Lokacija: {usluga.lokacija}</p>
                        {usluga.izabraniPaket && (
                          <p>
                            Paket: {usluga.izabraniPaket.nazivUsluge} - {usluga.izabraniPaket.cenaUsluge} RSD
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* === PRIKAZ DOGADJAJ MAPE (READONLY) === */}
            {dogadjaj.Mapa && (
              <div className="event-preview-section">
                <label className="event-preview-label">Mapa događaja:</label>
                <PrikazDogadjajMape mapa={dogadjaj.Mapa} />
              </div>
            )}

            <div className="event-preview-action">
              <button
                type="button"
                className="event-preview-submit"
                disabled={loading}
                onClick={handleSave}
              >
                {loading ? "Čuvam..." : "Sačuvaj i završi"}
              </button>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
