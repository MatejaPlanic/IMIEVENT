import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import KarticaSaDogadjajem from "../PocetnaStrana/KarticaSaDogadjajem";
import HederLogovan from "../../komponente/HederLogovan";
import { CenteredLoader } from "../../komponente/Loader";
import Footer from "../../komponente/Footer";
import config from "../../config";
import "./OmiljeniDogadjaji.css";

export default function OmiljeniDogadjaji() {
  const navigate = useNavigate();
  const [omiljeni, setOmiljeni] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refresh, setRefresh] = useState(false);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("date_desc");

  const token = typeof window !== "undefined" ? localStorage.getItem("token") : "";

  useEffect(() => {
    setLoading(true);
    fetch(`${config.baseURL}/api/OmiljeniDogadjaji/VratiOmiljeneDogadjaje`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        setOmiljeni(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Greška prilikom dohvatanja omiljenih Dogadjaja:", err);
        setOmiljeni([]);
        setLoading(false);
      });
  }, [token, refresh]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = omiljeni.filter((d) => {
      const naziv = (d?.naziv || "").toLowerCase();
      const lok = (d?.lokacija || "").toLowerCase();
      return !q || naziv.includes(q) || lok.includes(q);
    });
    const getDate = (x) => {
      const dt = x?.sesija ? new Date(x.sesija.datumPocetka) : null;
      return dt ? dt.getTime() : 0;
    };
    if (sort === "date_asc") list.sort((a, b) => getDate(a) - getDate(b));
    else if (sort === "date_desc") list.sort((a, b) => getDate(b) - getDate(a));
    else if (sort === "name_asc") list.sort((a, b) => (a.naziv || "").localeCompare(b.naziv || ""));
    else if (sort === "name_desc") list.sort((a, b) => (b.naziv || "").localeCompare(a.naziv || ""));
    return list;
  }, [omiljeni, query, sort]);

  const handleOpen = (dogadjaj) => navigate(`/dogadjaj/${dogadjaj.id}`);

  return (
    <div className="fav-page">
      <HederLogovan />

      <main className="fav-shell">
        {/* Hero */}
        <section className="fav-hero">
          <div className="fav-hero-inner">
            <h1>Omiljeni događaji</h1>
            <p>Brz pristup događajima koje ste sačuvali. Pretražite, sortirajte i otvorite detalje.</p>
          </div>
        </section>

        {/* Controls */}
        <section className="fav-controls" aria-label="Kontrole pretrage i sortiranja">
          <div className="fav-controls-inner">
            <div className="fav-search">
              <input
                type="text"
                placeholder="Pretraži po nazivu ili lokaciji…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Pretraži omiljene"
              />
            </div>
            <div className="fav-sort">
              <label htmlFor="fav-sort" className="sr-only">Sortiranje</label>
              <select id="fav-sort" value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="date_desc">Najnoviji datumi</option>
                <option value="date_asc">Najraniji datumi</option>
                <option value="name_asc">Naziv A–Z</option>
                <option value="name_desc">Naziv Z–A</option>
              </select>
            </div>
            <div className="fav-count" aria-live="polite">{filtered.length} stavki</div>
          </div>
        </section>

        {/* Grid */}
        <section className="fav-grid-section">
          {loading ? (
            <CenteredLoader text="Učitavanje omiljenih…" />
          ) : filtered.length === 0 ? (
            <div className="fav-empty">
              <div className="fav-empty-card">
                <div className="emoji" aria-hidden>⭐</div>
                <h3>Još nema omiljenih</h3>
                <p>Dodajte događaje u omiljene klikom na zvezdicu. Pojaviće se ovde radi lakšeg pristupa.</p>
              </div>
            </div>
          ) : (
            <div className="fav-grid">
              {filtered.map((omiljen, i) => {
                const prvaSesija = omiljen.sesija;
                const datumDetalj = prvaSesija
                  ? new Date(prvaSesija.datumPocetka).toLocaleDateString("sr-Latn-RS", {
                      day: "2-digit",
                      month: "2-digit",
                    })
                  : "";
                const datum = prvaSesija
                  ? new Date(prvaSesija.datumPocetka).toLocaleDateString("sr-Latn-RS", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })
                  : "";
                const cena = omiljen.karta?.cena ?? "Besplatno";
                const imageBase64 = omiljen.slika ? `data:image/jpeg;base64,${omiljen.slika}` : undefined;
                return (
                  <KarticaSaDogadjajem
                    key={omiljen.id || i}
                    id={omiljen.id}
                    image={imageBase64}
                    title={omiljen.naziv || "(Bez naziva)"}
                    date={datum}
                    tip={omiljen.tip}
                    lokacija={omiljen.lokacija}
                    datumDetalj={datumDetalj}
                    cena={cena}
                    onClickFun={() => handleOpen(omiljen)}
                    onZvezdicaKlik={() => setRefresh((prev) => !prev)}
                  />
                );
              })}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
