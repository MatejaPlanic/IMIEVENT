import React, { useRef, useState } from "react";
import HederLogovan from "../../komponente/HederLogovan";
import Footer from "../../komponente/Footer";
import "./KreirajDogadjajMediji.css";
import { useNavigate } from "react-router-dom";
import { IoDownloadOutline } from "react-icons/io5";
import { useDogadjaj } from "./DogadjajContext";

export default function KreirajDogadjajMediji() {
  const fileInput = useRef();
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null); // Novo stanje za odabranu sliku
  const navigate = useNavigate();
  const { dogadjaj, updateField, setDogadjaj } = useDogadjaj();

  const handleFileChange = (e) => {
  // Prvo, dobijemo nove fajlove koje je korisnik izabrao
  const newlySelectedFiles = Array.from(e.target.files);

  // Zatim, spojimo (merge) nove fajlove sa starim
  const updatedFiles = [...files, ...newlySelectedFiles];

  // Postavimo novo stanje sa svim fajlovima
  setFiles(updatedFiles);

  // Sada, obradimo sve fajlove zajedno (i stare i nove)
  const readerPromises = updatedFiles.map(
    file =>
      new Promise(resolve => {
        const reader = new FileReader();
        reader.onload = (ev) => resolve(ev.target.result.split(",")[1]);
        reader.readAsDataURL(file);
      })
  );

  Promise.all(readerPromises).then(base64Slike => {
    updateField("Slike", base64Slike);
  });
};

  const handleSave = async () => {
    setLoading(true);
    navigate("/kreiraj-dogadjaj-pregled");
  };

  const handleDropzoneClick = () => fileInput.current.click();

  // Dodate funkcije
  const openModal = (e,file) => {
     e.stopPropagation(); 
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
                  Ubaci fajlove koje želiš da dodaš (slika)
                </div>
                {files.length > 0 && (
                  <div style={{ marginTop: 18, display: "flex", gap: 12, flexWrap: "wrap" }}>
                    {files.map((f, i) => (
                      <div
                        key={i}
                        style={{ width: 60, height: 60, borderRadius: 8, overflow: "hidden", border: "1px solid #b6b6b6", background: "#fafafa", cursor: "pointer" }}
                        onClick={(e) => {
                            e.stopPropagation(); 
                            openModal(e, f);
                        }} 
                      >
                        {f.type.startsWith("image") ? (
                          <img src={URL.createObjectURL(f)} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                        ) : (
                          <video src={URL.createObjectURL(f)} style={{ width: "100%", height: "100%" }} controls />
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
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
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            backgroundColor: "rgba(0, 0, 0, 0.8)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 1000,
          }}
          onClick={closeModal} // Zatvara modal klikom van slike
        >
          <img
            src={selectedImage}
            alt="Uvećana slika"
            style={{ maxWidth: "90%", maxHeight: "90%" }}
            onClick={(e) => e.stopPropagation()} // Sprečava zatvaranje modala klikom na sliku
          />
        </div>
      )}
    </div>
  );
}