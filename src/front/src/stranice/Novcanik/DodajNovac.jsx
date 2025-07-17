import React, { useState } from "react";
import "./DodajNovac.css";

const DodajNovac = ({ onClose, onSubmit }) => {
  const [iznos, setIznos] = useState("");

  const handleSubmit = () => {
    const broj = parseFloat(iznos);
    if (isNaN(broj) || broj <= 0) {
      alert("Unesite validan iznos veći od 0.");
      return;
    }
    onSubmit(broj);
  };

  return (
    <div className="popup-overlay">
      <div className="popup-content">
        
        <h3>Dodaj novac na račun</h3>
        <input
          type="number"
          placeholder="Unesite iznos za uplatu"
          className="popup-input"
          value={iznos}
          onChange={(e) => setIznos(e.target.value)}
        />
        <button className="otvaranje" onClick={handleSubmit}>
          Nastavi
        </button>
        <button className="popup-close" onClick={onClose}><span>×</span></button>
      </div>
    </div>
  );
};

export default DodajNovac;
