import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./OmiljeniDogadjaji.css";
import KarticaSaDogadjajem from "../PocetnaStrana/KarticaSaDogadjajem";
import HederLogovan from "../../komponente/HederLogovan";
import { CenteredLoader } from "../../komponente/Loader";
import Footer from "../../komponente/Footer";
import config from "../../config";

export default function OmiljeniDogadjaji() {
  const navigate = useNavigate();
  const [omiljeni, setOmiljeni] = useState([]);
  const [refresh, setRefresh] = useState(false);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem("token") || "";

  const handleClick = (dogadjaj) => navigate(`/dogadjaj/${dogadjaj.id}`);

  useEffect(() => {
    let abort = false;
    setLoading(true);
    fetch(`${config.baseURL}/api/OmiljeniDogadjaji/VratiOmiljeneDogadjaje`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((data) => {
        if (!abort) setOmiljeni(Array.isArray(data) ? data : []);
      })
      .catch((err) =>
        console.error("Greška prilikom dohvatanja omiljenih:", err)
      )
      .finally(() => !abort && setLoading(false));
    return () => {
      abort = true;
    };
  }, [refresh, token]);

  return (
    <div className="app-root">
      {/* STICKY HEADER van sadržajnog boksa */}
      <header className="site-header">
        <HederLogovan />
      </header>

      <main className="page">
        <section className="CelaStrana">
          <h2 className="naslov">Omiljeni događaji</h2>

          <div className="grid">
            {loading ? (
              <CenteredLoader text="Učitavanje omiljenih…" />
            ) : (
              omiljeni.map((omiljen, i) => {
                const s = omiljen.sesija;
                const datumDetalj = s
                  ? new Date(s.datumPocetka).toLocaleDateString("sr-Latn-RS", {
                      day: "2-digit",
                      month: "2-digit",
                    })
                  : "";

                const datum = s
                  ? new Date(s.datumPocetka).toLocaleDateString("sr-Latn-RS", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })
                  : "";

                const cena = omiljen.karta?.cena ?? "Besplatno";
                const imageBase64 = omiljen.slika
                  ? `data:image/jpeg;base64,${omiljen.slika}`
                  : undefined;

                return (
                  <div className="grid-item" key={omiljen.id ?? i}>
                    <KarticaSaDogadjajem
                      id={omiljen.id}
                      image={imageBase64}
                      title={omiljen.naziv || "?????"}
                      date={datum}
                      tip={omiljen.tip}
                      lokacija={omiljen.lokacija}
                      datumDetalj={datumDetalj}
                      cena={cena}
                      onClickFun={() => handleClick(omiljen)}
                      onZvezdicaKlik={() => setRefresh((p) => !p)}
                    />
                  </div>
                );
              })
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
