// Pokrenuti u cmd-u sledecu komandu npm install date-fns u folderu front

import KalendarKomponenta from "../../komponente/KalendarKomponenta";
import HederLogovan from "../../komponente/HederLogovan";
import config from "../../config";
import React, { useEffect } from "react";
import { useLocation } from "react-router-dom";

function Kalendar() {
  const location = useLocation();

  // (Opcionalno) Ako baš želiš rebuild grupisanja na serveru – pozovi ga SVAKI put kad uđeš na stranicu
  useEffect(() => {
    const ac = new AbortController();
    (async () => {
      try {
        const res = await fetch(`${config.baseURL}/api/DodajDatume`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          cache: "no-store",
          signal: ac.signal,
        });
        if (!res.ok) console.warn("GRESKA PRILIKOM GRUPISANJA DOGADJAJA");
      } catch {}
    })();
    return () => ac.abort();
  }, [location.key]);

  return (
    <>
      <HederLogovan />
      {/* ključ FORCIRA remount pri svakoj navigaciji na ovu rutu */}
      <KalendarKomponenta key={location.key} />
    </>
  );
}

export default Kalendar;
