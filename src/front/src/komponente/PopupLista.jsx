import React, { useEffect, useState } from "react";
import "./PopupLista.css"; // napravi css fajl ako ga nema

const PopupLista = ({ open, onClose, korisnikId, mode }) => {
  const [dogadjaji, setDogadjaji] = useState([]);

  useEffect(() => {
    if (open && mode === "dogadjaji") {
      fetch("http://localhost:5167/api/SaljiDogadjaje/filtrirani", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        },
        body: JSON.stringify({ korisnikId }),
      })
        .then((res) => res.json())
        .then((data) => {
          setDogadjaji(data.dogadjaji || []);
        })
        .catch((err) =>
          console.error("Greška prilikom dohvatanja događaja:", err)
        );
    }
  }, [open, korisnikId, mode]);

  if (!open) return null;

  return (
    <div className="popup-overlay">
      <div className="popup-content">
        <button className="popup-close" onClick={onClose}>
          X
        </button>
        <h2>{mode === "dogadjaji" ? "Događaji korisnika" : "Usluge korisnika"}</h2>
        <div className="popup-lista">
          {dogadjaji.length > 0 ? (
            dogadjaji.map((d) => (
              <div
                key={d.id}
                className="popup-kartica"
                onClick={() => (window.location.href = `/dogadjaj/${d.id}`)}
              >
                <h3>{d.naziv}</h3>
                <p>{d.opis}</p>
              </div>
            ))
          ) : (
            <p>Nema rezultata.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default PopupLista;
