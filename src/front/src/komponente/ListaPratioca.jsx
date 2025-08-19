import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./ListaPracenih.css";
import profil from "./profil.png"
const API_URL = "http://localhost:5167";

export default function ListaPratilaca({ open, onClose, fetchPratioca, setProfil }) {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);

  useEffect(() => {
    if (open) {
      fetchPratioca()
        .then(data => {
          setUsers(data);
        })
        .catch(err => {
          console.error("Greška pri dohvatanju zapraćenih:", err);
        });
    }
  }, [open, fetchPratioca]); 

  if (!open) return null; 

  return (
    <div className="preklapanje-zapraceni-korisnici">
  <div className="modal-lista-pracenja">
    <div className="modal-zaglavlje-lista-pracenja">
      <h2>Korisnici koji vas prate</h2>
      <button className="modal-dugme-zatvori" onClick={onClose}>×</button>
    </div>

    <div className="lista-pracenih-korisnika">
      {users.length > 0 ? (
        users.map(user => (
          <div key={user.id} 
     className="stavka-pracenog-korisnika" 
     onClick={() => navigate(`/profilJavni/${user.id}`)}>
      <div className="mlakii">
  <img 
    className="profilna-slika" 
    src={user.slika ? `data:image/jpeg;base64,${user.slika}` : profil} 
    alt={user.username} 
  />
  <span className="ime-pracenog-korisnika">{user.username}</span>
  </div>
</div>
        ))
      ) : (
        <p className="nema-pracenih-korisnika">Ne pratite nikoga.</p>
      )}
    </div>
  </div>
</div>
  );
}
