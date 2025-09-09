import React, { useState, useEffect } from "react";
import "./ServicesPopup.css";

function ServicesPopup({ usluge, onClose, onSave, initialSelectedServices }) {
  const [selectedServices, setSelectedServices] = useState(initialSelectedServices || []);

  // Ažurira stanje izabranih usluga kada se otvori pop-up
  // sa novim početnim vrednostima
  useEffect(() => {
    setSelectedServices(initialSelectedServices || []);
  }, [initialSelectedServices]);

  const handleCheckboxChange = (usluga) => {
    const isSelected = selectedServices.some(s => s.naziv === usluga.naziv);
    setSelectedServices(prev => {
      if (isSelected) {
        return prev.filter(s => s.naziv !== usluga.naziv);
      } else {
        return [...prev, usluga];
      }
    });
  };

  const handleSave = () => {
    onSave(selectedServices);
  };

  return (
    <div className="popup-overlay">
      {console.log("Usluge u pop-upu:", usluge)}
      {console.log("aaa")}
      <div className="popup-content">
        <h3>Dodaj usluge za kartu</h3>
        <p className="popup-info">Izaberite usluge koje su uključene u ovu kartu.</p>
        <div className="usluge-list">
          {usluge && usluge.length > 0 ? (
            usluge.map((usluga, index) => (
              <div key={index} className="usluga-item">
                <input
                  type="checkbox"
                  id={`usluga-${index}`}
                  checked={selectedServices.some(s => s.naziv === usluga.naziv)}
                  onChange={() => handleCheckboxChange(usluga)}
                />
                <label htmlFor={`usluga-${index}`}>
                  <strong>{usluga.naziv}</strong> - {usluga.opis}
                </label>
              </div>
            ))
          ) : (
            <p>Nema dostupnih usluga.</p>
          )}
        </div>
        <div className="popup-buttons">
          <button onClick={onClose} className="btn-cancel">Poništi</button>
          <button onClick={handleSave} className="btn-save">Sačuvaj</button>
        </div>
      </div>
    </div>
  );
}

export default ServicesPopup;
