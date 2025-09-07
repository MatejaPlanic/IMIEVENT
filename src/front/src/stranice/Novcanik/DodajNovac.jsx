import React, { useEffect, useRef, useState } from "react";
import "./DodajNovac.css";

const DodajNovac = ({ onClose, onSubmit }) => {
  const [iznos, setIznos] = useState("");
  const [toastMsg, setToastMsg] = useState("");
  const [showToast, setShowToast] = useState(false);
  const toastTimerRef = useRef(null);

  const notify = (msg) => {
    setToastMsg(msg);
    setShowToast(true);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setShowToast(false);
    }, 5000);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const handleSubmit = () => {
    const broj = parseFloat(iznos);
    if (isNaN(broj) || broj <= 0) {
      notify("Unesite validan iznos veći od 0 RSD.");
      return;
    }
    if (broj > 100000) {
      notify("Možete dodati najviše 100,000 RSD.");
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
        <button className="popup-close" onClick={onClose}>
          <span>×</span>
        </button>
      </div>
      {showToast && (
        <div className="wallet-toast" role="alert" aria-live="assertive">
          <div className="wallet-toast-content">
            <div className="wallet-toast-icon">⚠️</div>
            <div className="wallet-toast-text">{toastMsg}</div>
            <button
              className="wallet-toast-close"
              onClick={() => setShowToast(false)}
              aria-label="Zatvori obaveštenje"
            >
              ×
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DodajNovac;
