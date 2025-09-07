import React, { useRef, useState } from "react";
import HederLogovan from "../../komponente/HederLogovan";
import Footer from "../../komponente/Footer";
import "./KreirajDogadjajMediji.css";
import { useNavigate } from "react-router-dom";
import { IoDownloadOutline } from "react-icons/io5";
import { useDogadjaj } from "./DogadjajContext";
import { FiX } from "react-icons/fi";

export default function KreirajDogadjajMediji() {
  const fileInput = useRef();
  const [files, setFiles] = useState([]);
  const [rejectedFiles, setRejectedFiles] = useState([]); // ⟵ vidljive greške umesto alert()
  const [loading, setLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const navigate = useNavigate();
  const { dogadjaj, updateField } = useDogadjaj();

  const MAX_FILE_SIZE = 8 * 1024 * 1024; // 8 MB

  const handleFileChange = async (e) => {
    const newlySelectedFiles = Array.from(e.target.files || []);
    if (newlySelectedFiles.length === 0) return;

    // podeli na validne i odbijene (prevelike)
    const nextRejected = [];
    const validFiles = [];

    for (const f of newlySelectedFiles) {
      if (f.size <= MAX_FILE_SIZE) validFiles.push(f);
      else nextRejected.push({ name: f.name, size: f.size });
    }

    // zapamti odbijene (dodaj ih uz postojeće poruke)
    setRejectedFiles((prev) => [...prev, ...nextRejected]);

    // ažuriraj listu fajlova (spajamo sa postojećim)
    const updatedFiles = [...files, ...validFiles];
    setFiles(updatedFiles);

    // pretvori sve PRIHVAĆENE fajlove (ne uključujemo odbijene) u base64 i upiši u context
    const readerPromises = updatedFiles.map(
      (file) =>
        new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = (ev) => resolve(ev.target.result.split(",")[1]);
          reader.readAsDataURL(file);
        })
    );

    const base64Slike = await Promise.all(readerPromises);
    updateField("Slike", base64Slike);
  };

  const handleRemoveFile = (index) => {
    const newFiles = files.filter((_, i) => i !== index);
    setFiles(newFiles);

    // ažuriraj i context (izbaci taj base64)
    const newBase64 = (dogadjaj.Slike || []).filter((_, i) => i !== index);
    updateField("Slike", newBase64);
  };

  const handleSave = async () => {
    setLoading(true);
    navigate("/kreiraj-dogadjaj-pregled");
  };

  const handleDropzoneClick = () => fileInput.current?.click();

  const openModal = (file) => {
    setSelectedImage(URL.createObjectURL(file));
  };
  const closeModal = () => setSelectedImage(null);

  return (
    <div className="mediji-page">
      <HederLogovan />
      <div className="mediji-bg">
        <div className="mediji-content">
          <div className="mediji-title-row">
            <button className="mediji-back" onClick={() => navigate(-1)}>
              &larr;
            </button>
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
              accept="image/*"
            />
            <div
              className="dropzone"
              tabIndex={0}
              onClick={handleDropzoneClick}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleDropzoneClick();
                }
              }}
              role="button"
              aria-label="Dodaj slike"
            >
              <div className="dropzone-browse">Potraži fajl koji želiš da dodaš</div>
              <div className="dropzone-content">
                <div className="dropzone-arrow">
                  <IoDownloadOutline size={64} color="#818181" />
                </div>
                <div className="dropzone-text">
                  Ubaci fajlove koje želiš da dodaš (slika)
                </div>
              </div>
            </div>

            {/* Napomena + greške */}
            <div className="dropzone-note">Maksimalna veličina je 8&nbsp;MB po slici.</div>
            {rejectedFiles.length > 0 && (
              <div className="dropzone-error" role="alert">
                Slika prelazi limit (8&nbsp;MB):
                <ul className="dropzone-error-list">
                  {rejectedFiles.map((f, i) => (
                    <li key={`${f.name}-${i}`} className="dropzone-error-item">
                      {f.name}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Pregled slika */}
          {files.length > 0 && (
            <div className="image-previews-container">
              {files.map((file, index) => (
                <div key={index} className="image-preview-wrapper">
                  <img
                    src={URL.createObjectURL(file)}
                    alt={`Događaj slika ${index + 1}`}
                    className="image-preview-thumbnail"
                    onClick={() => openModal(file)}
                  />
                  <button
                    className="remove-image-btn"
                    onClick={() => handleRemoveFile(index)}
                    aria-label="Ukloni sliku"
                    title="Ukloni sliku"
                  >
                    <FiX />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Dugme za nastavak */}
          <div className="form-btn-row right">
            <button
              type="button"
              className="submit-btn big"
              disabled={loading}
              onClick={handleSave}
            >
              {loading ? "Čuvam..." : "Sačuvaj i završi"}
            </button>
          </div>
        </div>
      </div>

      <Footer />

      {/* Modal za uvećanu sliku */}
      {selectedImage && (
        <div className="image-modal-overlay" onClick={closeModal}>
          <div className="image-modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="image-modal-close-btn" onClick={closeModal} aria-label="Zatvori">
              <FiX />
            </button>
            <img src={selectedImage} alt="Uvećana slika" className="enlarged-image" />
          </div>
        </div>
      )}
    </div>
  );
}
