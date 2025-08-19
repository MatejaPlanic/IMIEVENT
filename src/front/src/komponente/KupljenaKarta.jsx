import React, { useState, useRef } from 'react';
import './KupljenaKarta.css';
import kartaSlika from './arsenal.jpg';
import { QRCodeSVG } from 'qrcode.react';

const KupljenaKarta = ({
  id,
  idDogadjaja,
  lokacijaDogadjaja,
  nazivKarte,
  narudzbenica,
  SlikaDogadjaja,
  nazivDogadjaja,
  sesije,
  qrCode,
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
        <img src={SlikaDogadjaja !== "" ? SlikaDogadjaja : kartaSlika} alt={nazivDogadjaja} />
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
            <p className="value">{lokacijaDogadjaja}</p>
          </div>
          <div>
            <p className="label">Start Date</p>
            <p className="value">{sesije[0]?.datumPocetka}</p>
          </div>
          <div>
            <p className="label">End Date</p>
            <p className="value">{sesije[0]?.datumKraja}</p>
          </div>
          <div>
            <p className="label">Name</p>
            <p className="value">{nazivKarte}</p>
          </div>
          <div>
            <p className="label">Order #</p>
            <p className="value">{narudzbenica}</p>
          </div>
        </div>
      </div>
    </div>
  );

  const BackContent = () => (
   <div className="flip-back">
    <div className='iznad'>
    <div className="back-left">
      <h2>QR Kod za vašu kartu</h2>
      <p>Skenirajte kod na ulazu</p>
    </div>
    <div className="back-right">
      {qrCode ? (
        <img src={qrCode} alt="QR Karta" style={{ width: "200px" }} />
      ) : (
        <p>Učitavanje...</p>
      )}
    </div>
    </div>
    <div className="back-bottom">
      <button onClick={() => setFlipped(false)}>⬅ Nazad</button>
      <button>Email</button>
      <button>Preuzmi</button>

    </div>
    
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
