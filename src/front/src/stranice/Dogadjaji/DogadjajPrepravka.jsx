import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "./DogadjajUredi.css";
import Footer from "../../komponente/Footer";
import Heder from "../../komponente/Heder";
function formatDatumISO(dt) {
  if (!dt) return "";
  const d = new Date(dt);
  return d.toISOString().split("T")[0];
}

export default function DogadjajUredi() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [dogadjaj, setDogadjaj] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef();
  const [novaSesija, setNovaSesija] = useState({
  datumPocetka: "",
  datumKraja: "",
  vremePocetka: "",
  vremeKraja: ""
});
  useEffect(() => {
    fetch(`http://localhost:5167/api/VratiDogadjajId/${id}`, {
      headers: { Authorization: "Bearer " + sessionStorage.getItem("token") },
    })
      .then((res) => res.json())
      .then((data) => {
        setDogadjaj(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  if (loading) return <div>Učitavanje...</div>;
  if (!dogadjaj) return <div>Dogadjaj nije pronađen</div>;

  // Promeni vrednost u dogadjaju za simple polje
  const handleChange = (field, value) => {
    setDogadjaj((d) => ({ ...d, [field]: value }));
  };

  // Promeni kategorije (kao niz stringova iz textarea linija)
  const handleKategorijeChange = (e) => {
    const vrednost = e.target.value;
    const kat = vrednost
      .split("\n")
      .map((k) => k.trim())
      .filter((k) => k.length > 0);
    handleChange("kategorija", kat);
  };

  // Sesije su niz objekata s datumima, ovde samo uređujemo datum početka i kraja po indeksu
  const handleSesijaChange = (index, polje, vrednost) => {
    const noveSesije = [...(dogadjaj.sesije || [])];
    if (!noveSesije[index]) noveSesije[index] = {};
    noveSesije[index][polje] = vrednost;
    handleChange("sesije", noveSesije);
  };

  // Dodaj novu sesiju
  const dodajSesiju = () => {
    const noveSesije = [...(dogadjaj.sesije || []), {
      datumPocetka: "",
      datumKraja: "",
      vremePocetka: "",
      vremeKraja: ""
    }];
    handleChange("sesije", noveSesije);
  };

  // Karte: menjaj po indeksu i polju
  const handleKartaChange = (index, polje, vrednost) => {
    const noveKarte = [...(dogadjaj.karte || [])];
    if (!noveKarte[index]) noveKarte[index] = {};
    if (polje === "cena" || polje === "dostupneKarte") {
      const num = parseInt(vrednost, 10);
      noveKarte[index][polje] = isNaN(num) ? 0 : num;
    } else {
      noveKarte[index][polje] = vrednost;
    }
    handleChange("karte", noveKarte);
  };

  // Dodaj novu kartu
  const dodajKartu = () => {
    const noveKarte = [...(dogadjaj.karte || []), { naziv: "", cena: 0, dostupneKarte: 0 }];
    handleChange("karte", noveKarte);
  };

  // Dodavanje slika - konvertujemo u base64 i dodajemo u niz
  const handleFileChange = (e) => {
    const files = e.target.files;
    if (!files.length) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      const base64 = ev.target.result.split(",")[1]; // ukloni prefix data:image/jpeg;base64,
      const noveSlike = [...(dogadjaj.slike || []), base64];
      handleChange("slike", noveSlike);
    };
    reader.readAsDataURL(files[0]);
  };

  // Obrisi sliku po indeksu
  const obrisiSliku = (index) => {
    const noveSlike = [...(dogadjaj.slike || [])];
    noveSlike.splice(index, 1);
    handleChange("slike", noveSlike);
  };

  // Spremi izmene
  const sacuvaj = () => {
    setSaving(true);
    fetch(`http://localhost:5167/api/IzmeniDogadjaj/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + sessionStorage.getItem("token"),
      },
      body: JSON.stringify(dogadjaj),
    })
      .then((res) => {
        if (!res.ok) throw new Error("Greška prilikom čuvanja");
        return res.json();
      })
      .then(() => {
        alert("Izmene su sačuvane");
        navigate(`/dogadjaj/${id}`);
      })
      .catch(() => alert("Greška prilikom čuvanja"))
      .finally(() => setSaving(false));
  };

  return (
    <>
    <Heder></Heder>
    <div className="dogadjaj-uredi">
        
    <div style={{ maxWidth: 900, margin: "auto", padding: 20 }}>
      <h2>Uredi događaj</h2>

      <label><b>Naziv događaja</b></label>
      <input
        type="text"
        value={dogadjaj.naziv || ""}
        onChange={(e) => handleChange("naziv", e.target.value)}
        style={{ width: "100%", marginBottom: 12 }}
      />

      <label><b>Lokacija</b></label>
      <input
        type="text"
        value={dogadjaj.lokacija || ""}
        onChange={(e) => handleChange("lokacija", e.target.value)}
        style={{ width: "100%", marginBottom: 12 }}
      />

      <label><b>Kategorije (jedna po liniji)</b></label>
      <textarea
        value={(dogadjaj.kategorija || []).join("\n")}
        onChange={handleKategorijeChange}
        rows={3}
        style={{ width: "100%", marginBottom: 12 }}
      />

      <label><b>Opis</b></label>
      <textarea
        value={dogadjaj.opis || ""}
        onChange={(e) => handleChange("opis", e.target.value)}
        rows={6}
        style={{ width: "100%", marginBottom: 20 }}
      />

      <h3>Sesije</h3>
{(dogadjaj.sesije || []).map((s, i) => (
  <div key={i} className="sesija-red" style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 8 }}>
    <input
      type="date"
      value={formatDatumISO(s.datumPocetka)}
      onChange={e => {
        const noveSesije = [...(dogadjaj.sesije || [])];
        noveSesije[i] = { ...noveSesije[i], datumPocetka: e.target.value };
        handleChange("sesije", noveSesije);
      }}
    />
    <input
      type="date"
      value={formatDatumISO(s.datumKraja)}
      onChange={e => {
        const noveSesije = [...(dogadjaj.sesije || [])];
        noveSesije[i] = { ...noveSesije[i], datumKraja: e.target.value };
        handleChange("sesije", noveSesije);
      }}
    />
    <input
      type="time"
      value={s.vremePocetka || ""}
      onChange={e => {
        const noveSesije = [...(dogadjaj.sesije || [])];
        noveSesije[i] = { ...noveSesije[i], vremePocetka: e.target.value };
        handleChange("sesije", noveSesije);
      }}
    />
    <input
      type="time"
      value={s.vremeKraja || ""}
      onChange={e => {
        const noveSesije = [...(dogadjaj.sesije || [])];
        noveSesije[i] = { ...noveSesije[i], vremeKraja: e.target.value };
        handleChange("sesije", noveSesije);
      }}
    />
    <button
      onClick={() => {
        const noveSesije = [...(dogadjaj.sesije || [])];
        noveSesije.splice(i, 1);
        handleChange("sesije", noveSesije);
      }}
      style={{
        backgroundColor: "transparent",
        border: "none",
        color: "red",
        fontWeight: "bold",
        cursor: "pointer",
        fontSize: 18,
        lineHeight: 1,
      }}
      title="Obriši sesiju"
      aria-label="Obriši sesiju"
    >
      &times;
    </button>
  </div>
))}

<h3>Nova sesija</h3>
<div className="sesija-red" style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 8 }}>
  <input
    type="date"
    value={novaSesija.datumPocetka}
    onChange={e => setNovaSesija(prev => ({ ...prev, datumPocetka: e.target.value }))}
  />
  <input
    type="date"
    value={novaSesija.datumKraja}
    onChange={e => setNovaSesija(prev => ({ ...prev, datumKraja: e.target.value }))}
  />
  <input
    type="time"
    value={novaSesija.vremePocetka}
    onChange={e => setNovaSesija(prev => ({ ...prev, vremePocetka: e.target.value }))}
  />
  <input
    type="time"
    value={novaSesija.vremeKraja}
    onChange={e => setNovaSesija(prev => ({ ...prev, vremeKraja: e.target.value }))}
  />
  <button
    onClick={() => {
      if (
        !novaSesija.datumPocetka ||
        !novaSesija.datumKraja ||
        !novaSesija.vremePocetka ||
        !novaSesija.vremeKraja
      ) {
        alert("Popunite sva polja nove sesije pre dodavanja.");
        return;
      }
      const noveSesije = [...(dogadjaj.sesije || []), novaSesija];
      handleChange("sesije", noveSesije);
      setNovaSesija({
        datumPocetka: "",
        datumKraja: "",
        vremePocetka: "",
        vremeKraja: ""
      });
    }}
    style={{
      padding: "6px 12px",
      cursor: "pointer",
      backgroundColor: "#4caf50",
      color: "white",
      border: "none",
      borderRadius: 4,
      fontWeight: "bold",
    }}
  >
    Dodaj sesiju
  </button>
</div>



      <h3>Karte</h3>
      {(dogadjaj.karte || []).map((k, i) => (
        <div key={i} style={{ display: "flex", gap: 10, marginBottom: 8 }}>
          <input
            type="text"
            placeholder="Naziv karte"
            value={k.naziv || ""}
            onChange={(e) => handleKartaChange(i, "naziv", e.target.value)}
            style={{ flex: 1 }}
          />
          <input
            type="number"
            min={0}
            placeholder="Cena"
            value={k.cena || 0}
            onChange={(e) => handleKartaChange(i, "cena", e.target.value)}
            style={{ width: 80 }}
          />
          <input
            type="number"
            min={0}
            placeholder="Dostupno"
            value={k.dostupneKarte || 0}
            onChange={(e) => handleKartaChange(i, "dostupneKarte", e.target.value)}
            style={{ width: 80 }}
          />
        </div>
      ))}
      <button onClick={dodajKartu} style={{ marginBottom: 20 }}>
        + Dodaj kartu
      </button>

      <h3>Galerija</h3>
      <input
        type="file"
        accept="image/*"
        ref={fileInputRef}
        onChange={handleFileChange}
        style={{ marginBottom: 10 }}
      />
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginBottom: 20 }}>
        {(dogadjaj.slike || []).map((slika, i) => (
          <div key={i} style={{ position: "relative" }}>
            <img
              src={`data:image/jpeg;base64,${slika}`}
              alt={`Slika ${i + 1}`}
              style={{ height: 100, borderRadius: 6, objectFit: "cover" }}
            />
            <button
              onClick={() => obrisiSliku(i)}
              style={{
                position: "absolute",
                top: 2,
                right: 2,
                background: "rgba(255,0,0,0.8)",
                color: "white",
                border: "none",
                borderRadius: "50%",
                width: 24,
                height: 24,
                cursor: "pointer",
              }}
              title="Obriši sliku"
            >
              &times;
            </button>
          </div>
        ))}
      </div>

      <button
        onClick={sacuvaj}
        disabled={saving}
        style={{
          padding: "10px 20px",
          fontSize: 16,
          cursor: "pointer",
          backgroundColor: saving ? "#ccc" : "#4caf50",
          color: "white",
          border: "none",
          borderRadius: 6,
        }}
      >
        {saving ? "Čuvam..." : "Sačuvaj izmene"}
      </button>
    </div>
   
    </div>
     <Footer></Footer>
     </>
  );
}
