import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "./Verify.css"; // Uključujemo CSS fajl
import config from "../../config";
export default function Verify() {
  const { token } = useParams();
  const [msg, setMsg] = useState("Verifikacija u toku...");
  const navigate = useNavigate();

  useEffect(() => {
    fetch(`${config.baseURL}/api/RegistrujKorisnika/verify/${token}`)
      .then((res) => {
        // Uvek čitamo odgovor kao tekst (string), jer API vraća string poruku
        return res.text();
      })
      .then((text) => {
        // Proveravamo sadržaj teksta da bismo utvrdili da li je uspeh
        if (text.includes("Uspešno ste se verifikovali")) {
          setMsg(text); // Postavljamo poruku iz odgovora servera
          
          // Redirekcija na /login nakon 5 sekundi
          setTimeout(() => {
            navigate("/");
          }, 3000);
        } else {
          // Ako tekst ne sadrži poruku o uspehu, smatramo to greškom
          setMsg(text || "Greška pri verifikaciji");
        }
      })
      .catch((err) => {
        // Hvatamo eventualne mrežne greške i prikazujemo generičku poruku
        setMsg("Greška pri verifikaciji");
        console.error("Greška pri fetch-u:", err);
      });
  }, [token, navigate]);

  return (
    <div className="verify-container">
      <h2 className="verify-message">{msg}</h2>
    </div>
  );
}