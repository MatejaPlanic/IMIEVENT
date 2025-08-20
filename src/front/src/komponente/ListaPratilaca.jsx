import React, { useState, useEffect } from "react";
import "./ListaPracenih.css";

const API_URL = "http://localhost:5167";

export default function ListaPratilaca({ open, onClose, fetchPratioci, fetchZapraceni, setProfil }) {
  const [users, setUsers] = useState([]);
  const [loadingId, setLoadingId] = useState(null);

  useEffect(() => {
    if (open) {
      Promise.all([fetchPratioci(), fetchZapraceni()])
        .then(([pratioci, zapraceni]) => {
          // proverimo ko je od pratilaca već zapraćen
          const zapraceniIds = zapraceni.map(z => z.id);
          setUsers(
            pratioci.map(u => ({
              ...u,
              isFollowed: zapraceniIds.includes(u.id)
            }))
          );
        })
        .catch(err => {
          console.error("Greška pri dohvatanju podataka:", err);
        });
    }
  }, [open, fetchPratioci, fetchZapraceni]);

  if (!open) return null;

  async function handleFollow(userId, isFollowed) {
    try {
      setLoadingId(userId);

      if (isFollowed) {
        // ako već pratimo → otprati
        const res = await fetch(
          `${API_URL}/api/PracenjeKorisnikaKontroler/Otprati?korisnikId=${userId}`,
          {
            method: "DELETE",
            headers: {
              Authorization: `Bearer ${sessionStorage.getItem("token")}`
            }
          }
        );
        if (!res.ok) throw new Error("Neuspešan zahtev");
      } else {
        // ako ne pratimo → zaprati
        const res = await fetch(
          `${API_URL}/api/PracenjeKorisnikaKontroler/Zaprati?korisnikZaZapracivanjeId=${userId}`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${sessionStorage.getItem("token")}`
            }
          }
        );
        if (!res.ok) throw new Error("Neuspešan zahtev");
      }

      // ažuriramo state
      setUsers(prev =>
        prev.map(u =>
          u.id === userId ? { ...u, isFollowed: !isFollowed } : u
        )
      );
      if (setProfil) {
        setProfil(prev => ({
          ...prev,
          BrojPracenih: isFollowed
            ? Math.max((prev.BrojPracenih || 0) - 1, 0) // otpratio => -1
            : (prev.BrojPracenih || 0) + 1              // zapratio => +1
        }));
      }
    } catch (err) {
      console.error("Greška pri praćenju/otpraćivanju:", err);
    } finally {
      setLoadingId(null);
    }
  }

  return (
    <div className="overlay">
      <div className="modal">
        <div className="modal-header">
          <h2>Korisnici koji vas prate</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        <div className="user-list">
          {users.length > 0 ? (
            users.map(user => (
              <div key={user.id} className="user-item">
                <span className="user-name">{user.username}</span>
                <button
                  className={user.isFollowed ? "unfollow-btn" : "follow-back-btn"}
                  onClick={() => handleFollow(user.id, user.isFollowed)}
                  disabled={loadingId === user.id}
                >
                  {loadingId === user.id
                    ? "..."
                    : user.isFollowed
                    ? "Otprati"
                    : "Zaprati nazad"}
                </button>
              </div>
            ))
          ) : (
            <p className="no-users">Niko vas još ne prati.</p>
          )}
        </div>
      </div>
    </div>
  );
}
