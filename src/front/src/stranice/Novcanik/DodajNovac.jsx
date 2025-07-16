import React, { useState } from "react";
import "./DodajNovac.css";

const DodajNovac = ({ onClose, onSubmit }) => {
  function DodajNovac({ onClose, onSubmit }) {
  const [iznos, setIznos] = useState("");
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
        />
        <button className="popup-button" onClick={onSubmit}>
          Nastavi
        </button>
        <button className="popup-close" onClick={onClose}><span>×</span></button>
      </div>
    </div>
  );
};

export default DodajNovac;