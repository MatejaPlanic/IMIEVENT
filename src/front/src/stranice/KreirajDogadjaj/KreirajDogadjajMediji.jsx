import React, { useRef } from "react";
import HederLogovan from "../../komponente/HederLogovan";
import Footer from "../../komponente/Footer";
import "./KreirajDogadjajMediji.css";
import { useNavigate } from "react-router-dom";
import { IoDownloadOutline } from "react-icons/io5";
export default function Mediji() {
  const fileInput = useRef();

  const handleDropzoneClick = () => {
    fileInput.current.click();
  };

  const handleFileChange = (e) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      alert(`Izabrano fajlova: ${files.length}`);
    }
  };

  return (
    <div className="mediji-page">
      <HederLogovan />
      <div className="mediji-bg">
        <div className="mediji-content">
          {/* Naslov */}
          <div className="mediji-title-row">
            <button className="mediji-back">&larr;</button>
            <h1 className="mediji-title">Kreiraj svoj događaj</h1>
          </div>

          {/* Progress bar */}
          <div className="mediji-progressbar">
            <div className="progress-item">
              <div className="progress-circle">1</div>
              <span className="progress-label">Opis</span>
            </div>
            <div className="progress-line"></div>
            <div className="progress-item">
              <div className="progress-circle">2</div>
              <span className="progress-label">Resursi</span>
            </div>
            <div className="progress-line"></div>
            <div className="progress-item">
              <div className="progress-circle">3</div>
              <span className="progress-label">Karte</span>
            </div>
            <div className="progress-line"></div>
            <div className="progress-item active">
              <div className="progress-circle">4</div>
              <span className="progress-label">Mediji</span>
            </div>
          </div>

          {/* Dropzone */}
          <div className="dropzone-wrap">
            <input
              type="file"
              ref={fileInput}
              style={{ display: "none" }}
              multiple
              onChange={handleFileChange}
              accept="image/*,video/*"
            />
            <div
              className="dropzone"
              tabIndex={0}
              onClick={handleDropzoneClick}
              onKeyPress={e => { if (e.key === "Enter") handleDropzoneClick(); }}
            >
              <div className="dropzone-browse">Potraži fajl koji želiš da dodaš</div>
              <div className="dropzone-content">
                <div className="dropzone-arrow">
                  <IoDownloadOutline size={64} color="#818181" />
                </div>
                <div className="dropzone-text">
                  Ubaci fajlove koje želiš da dodaš (slika-snimak)
                </div>
              </div>
            </div>
          </div>

          <div className="form-btn-row right">
            <button type="button" className="submit-btn big">
              Sačuvaj i nastavi
            </button>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
