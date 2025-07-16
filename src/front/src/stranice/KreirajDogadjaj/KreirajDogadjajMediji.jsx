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
  const navigate = useNavigate();
  const { dogadjaj, updateField, setDogadjaj } = useDogadjaj();

  const handleFileChange = (e) => {
    const selected = Array.from(e.target.files);
    setFiles(selected);
    const readerPromises = selected.map(
      file =>
        new Promise(resolve => {
          const reader = new FileReader();
          reader.onload = (ev) => resolve(ev.target.result.split(",")[1]); // skini "data:image/png;base64,"
          reader.readAsDataURL(file);
        })
    );
    Promise.all(readerPromises).then(base64Slike => {
      updateField("Slike", base64Slike);
    });
  };
  const handleSave = async () => {
  setLoading(true);
  try {
    
    const formData = new FormData();
    formData.append("dogadjaj", JSON.stringify({
      ...dogadjaj,
      Slike: undefined
    }));
    files.forEach(f => formData.append("slike", f));

    const res = await fetch("http://localhost:5167/api/PrimajDogadjaj", {
      method: "POST",
      body: formData
    });

    if (res.ok) {
      setDogadjaj({});
      navigate("/dogadjaji");
    } else {
      alert("Greška pri čuvanju događaja.");
    }
  } catch (err) {
    alert("Greška na serveru!");
  } finally {
    setLoading(false);
  }
};

  const handleDropzoneClick = () => fileInput.current.click();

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
                  Ubaci fajlove koje želiš da dodaš (slika-snimak)
                </div>
                {files.length > 0 && (
                  <div style={{ marginTop: 18, display: "flex", gap: 12, flexWrap: "wrap" }}>
                    {files.map((f, i) => (
                      <div key={i} style={{ width: 60, height: 60, borderRadius: 8, overflow: "hidden", border: "1px solid #b6b6b6", background: "#fafafa" }}>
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
    </div>
  );
}
