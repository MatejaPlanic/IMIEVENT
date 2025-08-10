import React, { useState, useRef } from 'react';
import './KupljenaKarta.css';
import kartaSlika from './arsenal.jpg';

const KupljenaKarta = ({
  nazivDogadjaja,
  imeKupca,
  emailKupca,
  lokacija,
  datum,
  narudzbenicaId,
  slika
}) => {
  const [zoomData, setZoomData] = useState(null);
  const [flipped, setFlipped] = useState(false);
  const cardRef = useRef(null);

  const handleZoom = () => {
    const rect = cardRef.current.getBoundingClientRect();
    setZoomData({
      top: rect.top,
      left: rect.left,
      width: rect.width,
      height: rect.height
    });
  };

  const handleClose = () => {
    setZoomData(null);
    setFlipped(false);
  };

  const CardContent = () => (
    <div className="event-pass">
      <div className="event-pass-image">
        <img src={slika !== "" ? slika : kartaSlika} alt={nazivDogadjaja} />
      </div>
      <div className="event-pass-info">
        <h2 className="event-pass-title">EVENT PASS</h2>
        <div className="event-pass-details">
          <div>
            <p className="label">Event</p>
            <p className="value">{nazivDogadjaja}</p>
          </div>
          <div>
            <p className="label">Location</p>
            <p className="value">{lokacija}</p>
          </div>
          <div>
            <p className="label">Start Date</p>
            <p className="value">{datum[0]}</p>
          </div>
          <div>
            <p className="label">End Date</p>
            <p className="value">{datum[datum.length - 1]}</p>
          </div>
          <div>
            <p className="label">Name</p>
            <p className="value">{imeKupca}</p>
          </div>
          <div>
            <p className="label">Order #</p>
            <p className="value">{narudzbenicaId}</p>
          </div>
        </div>
      </div>
    </div>
  );

  const BackContent = () => (
    <div className="flip-back">
      <h2>QR Kod za vašu kartu</h2>
      <img
        src={`https://chart.googleapis.com/chart?cht=qr&chs=200x200&chl=${encodeURIComponent(
          `Order:${narudzbenicaId} | Event:${nazivDogadjaja}`
        )}&chld=L|0`}
        alt="QR Code"
        style={{ marginTop: "20px" }}
      />
      <p style={{ marginTop: "10px" }}>Skenirajte kod na ulazu</p>
      <button onClick={() => setFlipped(false)}>⬅ Nazad</button>
    </div>
  );

  return (
    <>
      {/* Originalna mala karta */}
      <div ref={cardRef} className="event-pass">
        <button className="corner-btn" onClick={handleZoom}>
          ⟳
        </button>
        <CardContent />
      </div>

      {/* Popup */}
      {zoomData && (
        <div className="popup-overlay">
          <div
            className="zoomed-card"
            style={{
              top: zoomData.top,
              left: zoomData.left,
              width: zoomData.width,
              height: zoomData.height
            }}
            onClick={handleClose}
          >
            <div className="zoomed-inner" onClick={(e) => e.stopPropagation()}>
              <div className="flip-container">
                <div className={`flip-card ${flipped ? 'flipped' : ''}`}>
                  <div className="flip-front">
                    <CardContent />
                    <div className="Ispod">
                      <button onClick={() => setFlipped(true)}>Pogledaj detalje</button>
                    </div>
                  </div>
                  <BackContent />
                </div>
              </div>
              <button className="close-btn" onClick={handleClose}>✕</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default KupljenaKarta;
