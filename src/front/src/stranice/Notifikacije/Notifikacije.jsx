import React, { useState } from "react";
import HederLogovan from "../../komponente/HederLogovan";
import Footer from "../../komponente/Footer";
import "./Notifikacije.css";

export default function Notifikacije() {
  const [notifikacije] = useState([
    {
      id: 1,
      poruka: "Vaš događaj 'Koncert u parku' je odobren.",
      datum: "2025-08-14T18:30:00",
      nova: true,
    },
    {
      id: 2,
      poruka: "Korisnik Ana vas je zapratio.",
      datum: "2025-08-13T14:20:00",
      nova: true,
    },
    {
      id: 3,
      poruka: "Podsetnik: Sutra imate zakazan sastanak.",
      datum: "2025-08-12T09:00:00",
      nova: false,
    },
  ]);

  return (
    <>
    <HederLogovan></HederLogovan>
     <div className="notifikacije-container">
      <h1 className="title">Vaše notifikacije</h1>
      <div className="notifikacije-list">
        {notifikacije.map((n) => (
          <div key={n.id} className={`notifikacija-card ${n.nova ? "nova" : ""}`}>
            <div className="notifikacija-header">
              <p className="poruka">{n.poruka}</p>
              {n.nova && <span className="badge">Novo</span>}
            </div>
            <p className="datum">
              {new Date(n.datum).toLocaleString("sr-RS")}
            </p>
          </div>
        ))}
      </div>
    </div>
    </>
   
  );
}
