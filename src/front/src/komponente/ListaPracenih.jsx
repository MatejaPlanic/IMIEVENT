import React, { useState, useEffect } from "react";
import "./ListaPracenih.css";

export default function ListaPracenih({ open, onClose, fetchPraceni }) {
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
  }, [open, fetchPraceni]); // kad se modal otvori ili promeni funkcija

  if (!open) return null; // Ako modal nije otvoren, ne renderuje se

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
                <span className="user-name">{user.ime}</span>
                <button className="unfollow-btn">Otprati</button>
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
