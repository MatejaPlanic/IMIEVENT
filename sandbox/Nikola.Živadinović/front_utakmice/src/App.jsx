import React, { useState, useEffect } from "react";
import UtakmicaForm from "./components/UtakmicaForm";
import UtakmicaList from "./components/UtakmicaList";

const API_URL = "http://localhost:5149/api/utakmice";

export default function App() {
  const [utakmice, setUtakmice] = useState([]);
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    fetch(API_URL)
      .then((res) => res.json())
      .then(setUtakmice)
      .catch((err) => alert("Greška pri učitavanju utakmica: " + err));
  }, []);

  const refreshUtakmice = () => {
    fetch(API_URL)
      .then((res) => res.json())
      .then(setUtakmice)
      .catch((err) => alert("Greška pri učitavanju utakmica: " + err));
  };

  const handleEdit = (utakmica) => {
    setEditing(utakmica);
  };

  const handleCancelEdit = () => {
    setEditing(null);
  };

  return (
    <div style={{ maxWidth: 600, margin: "auto" }}>
      <h1>Utakmice</h1>

      <UtakmicaForm
        key={editing ? editing.id : "new"} 
        initialData={editing}
        onSuccess={() => {
          refreshUtakmice();
          setEditing(null);
        }}
        onCancel={handleCancelEdit}
      />

      <UtakmicaList utakmice={utakmice} onEdit={handleEdit} onRefresh={refreshUtakmice} />
    </div>
  );
}