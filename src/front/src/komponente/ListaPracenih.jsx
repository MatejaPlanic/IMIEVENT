import React, { useState, useEffect } from "react";
import "./ListaPracenih.css";

const API_URL = "http://localhost:5167";

export default function ListaPracenih({ open, onClose, fetchPraceni, setProfil }) {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    if (open) {
      fetchPraceni()
        .then(data => {
          setUsers(data);
        })
        .catch(err => {
          console.error("Greška pri dohvatanju zapraćenih:", err);
        });
    }
  }, [open, fetchPraceni]); 

  if (!open) return null; 

  async function handleUnfollow(userId) {
  try {
    const res = await fetch(`${API_URL}/api/PracenjeKorisnikaKontroler/Otprati?korisnikId=${userId}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${sessionStorage.getItem("token")}`
      }
    });

    if (!res.ok) throw new Error("Neuspešan zahtev");

    setUsers(prev => prev.filter(u => u.id !== userId));
    setProfil(prev => ({
      ...prev,
      BrojPracenih: prev.BrojPracenih - 1
    }));
  } catch (err) {
    console.error("Greška pri otpravljanju korisnika:", err);
  }
}


  return (
    <div className="overlay">
      <div className="modal">
        <div className="modal-header">
          <h2>Korisnici koje pratite</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        <div className="user-list">
          {users.length > 0 ? (
            users.map(user => (
              <div key={user.id} className="user-item">
                <span className="user-name">{user.username}</span>
                <button className="unfollow-btn" onClick={() => handleUnfollow(user.id)}>Otprati</button>
              </div>
            ))
          ) : (
            <p className="no-users">Ne pratite nikoga.</p>
          )}
        </div>
      </div>
    </div>
  );
}
