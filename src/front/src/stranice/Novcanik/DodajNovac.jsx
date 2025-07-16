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
        <img
          src="https://cdn-icons-png.flaticon.com/512/1906/1906425.png"
          alt="Add money"
          className="popup-icon"
        />
        <h3>Dodaj novac na račun</h3>
        <input
          type="number"
          placeholder="Unesite iznos za uplatu"
          className="popup-input"
          value={iznos}
          onChange={(e) => setIznos(e.target.value)}
        />
        <button className="popup-button" onClick={handleSubmit}>
          Nastavi
        </button>
        <button className="popup-close" onClick={onClose}><span>×</span></button>
      </div>
    </div>
  );
};

export default DodajNovac;
