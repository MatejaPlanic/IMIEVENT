import React, { useState, useEffect } from "react";
import "./ListaPracenih.css";

export default function ListaPracenih({ fetchPraceni }) {
  const [open, setOpen] = useState(false);
  const [users, setUsers] = useState([]);

  useEffect(() => {
    if (open) {
      fetchPraceni().then(data => setUsers(data));
    }
  }, [open, fetchPraceni]);

  return (
    <>
      {/* Broj zapraćenih */}
      <span className="zapraceni-broj" onClick={() => setOpen(true)}>
        {users.length} zapraćenih
      </span>

      {/* Pop-up modal */}
      {open && (
        <div className="overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>Korisnici koje pratite</h2>
              <button className="close-btn" onClick={() => setOpen(false)}>×</button>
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
      )}
    </>
  );
}
