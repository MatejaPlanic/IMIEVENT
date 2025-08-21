import React, { useRef, useState } from "react";
import HederLogovan from "../../komponente/HederLogovan";
import Footer from "../../komponente/Footer";
import "./KreirajDogadjajMediji.css";
import { useNavigate } from "react-router-dom";
import { IoDownloadOutline } from "react-icons/io5";
import { useDogadjaj } from "./DogadjajContext";
import { FiX } from "react-icons/fi"; // Uvezeno za ikonu za brisanje

export default function KreirajDogadjajMediji() {
  const fileInput = useRef();
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const navigate = useNavigate();
  const { dogadjaj, updateField } = useDogadjaj();

  const handleFileChange = async (e) => {
    const newlySelectedFiles = Array.from(e.target.files);
    const updatedFiles = [...files, ...newlySelectedFiles];
    setFiles(updatedFiles);

    // Pretvoriti sve fajlove u Base64 za čuvanje u DogadjajContext
    const readerPromises = updatedFiles.map(file => {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (ev) => resolve(ev.target.result.split(",")[1]);
        reader.readAsDataURL(file);
      });
    });

    const base64Slike = await Promise.all(readerPromises);
    updateField("Slike", base64Slike);
  };

  const handleRemoveFile = (index) => {
    const newFiles = [...files];
    newFiles.splice(index, 1);
    setFiles(newFiles);

    // Ažurirati i DogadjajContext
    const newBase64Images = dogadjaj.Slike.filter((_, i) => i !== index);
    updateField("Slike", newBase64Images);
  };

  const handleSave = async () => {
    setLoading(true);
    navigate("/kreiraj-dogadjaj-pregled");
  };

  const handleDropzoneClick = () => fileInput.current.click();

  const openModal = (file) => {
    setSelectedImage(URL.createObjectURL(file));
  };

  const closeModal = () => {
    setSelectedImage(null);
  };

  return (
    <div className="mediji-page">
      <HederLogovan />
      <div className="mediji-bg">
        <div className="mediji-content">
          <div className="mediji-title-row">
            <button className="mediji-back" onClick={() => navigate(-1)}>&larr;</button>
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
              onKeyPress={e => { if (e.key === "Enter") handleDropzoneClick(); }}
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
          </div>
          {/* Prikaz slika sa opcijama za brisanje i uvećanje */}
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
      {/* Modal za prikaz uvećane slike */}
      {selectedImage && (
        <div className="image-modal-overlay" onClick={closeModal}>
          <div className="image-modal-content" onClick={e => e.stopPropagation()}>
            <button className="image-modal-close-btn" onClick={closeModal}>
              <FiX />
            </button>
            <img src={selectedImage} alt="Uvećana slika" className="enlarged-image" />
          </div>
        </div>
      )}
    </div>
  );
}