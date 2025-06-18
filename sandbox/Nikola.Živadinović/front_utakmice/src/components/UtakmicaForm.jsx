import React, { useState, useEffect } from "react";
import { Platform } from "react-native";
const API_URL = Platform.OS == "web" ? "http://localhost:5149/api/utakmice" : "http://192.168.1.3:5149/api/utakmice";

export default function UtakmicaForm({ initialData, onSuccess, onCancel }) {
  const [domacin, setDomacin] = useState("");
  const [gost, setGost] = useState("");
  const [rezultat, setRezultat] = useState("");

  useEffect(() => {
    if (initialData) {
      setDomacin(initialData.domacin || "");
      setGost(initialData.gost || "");
      setRezultat(initialData.rezultat || "");
    } else {
      setDomacin("");
      setGost("");
      setRezultat("");
    }
  }, [initialData]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const data = { domacin, gost, rezultat };

    if (initialData) {
      // UPDATE utakmice
      fetch(`${API_URL}/${initialData.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
        .then((res) => {
          if (!res.ok) throw new Error("Greška pri ažuriranju utakmice");
          if (res.status === 204) return null;
          return res.json();
        })
        .then(() => {
          onSuccess();
        })
        .catch((err) => alert(err.message));
    } else {
      fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
        .then((res) => {
          if (!res.ok) throw new Error("Greška pri dodavanju utakmice");
          return res.json();
        })
        .then(() => {
          onSuccess();
        })
        .catch((err) => alert(err.message));
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ marginBottom: 20, border: "1px solid #ccc", padding: 10 }}>
      <h3>{initialData ? "Ažuriraj utakmicu" : "Dodaj utakmicu"}</h3>

      <div>
        <label> Domaćin: </label>
        <input
          type="text"
          value={domacin}
          onChange={(e) => setDomacin(e.target.value)}
          required
        />
      </div>

      <div>
        <label> Gost: </label>
        <input
          type="text"
          value={gost}
          onChange={(e) => setGost(e.target.value)}
          required
        />
      </div>

      <div>
        <label> Rezultat: </label>
        <input
          type="text"
          value={rezultat}
          onChange={(e) => setRezultat(e.target.value)}
          placeholder="npr. 2:1"
          required
        />
      </div>

      <div style={{ marginTop: 10 }}>
        <button type="submit">{initialData ? "Potvrdi izmene" : "Dodaj"}</button>
        {initialData && (
          <button type="button" onClick={onCancel} style={{ marginLeft: 10 }}>
            Otkaži
          </button>
        )}
      </div>
    </form>
  );
}