import React, { useEffect,useState } from "react";
import "./KarticaSaDogadjajem.css";
import { GrLocation } from "react-icons/gr";
import { FaCalendarDays } from "react-icons/fa6";
import config from "../../config";
const placeholder = "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=400&q=80";

export default function EventCard({
  id="", 
  image = placeholder,
  title = "Protest studenata u Kragujevcu",
  date = "15. Februar 2025.",
  tip = "Protest",
  lokacija = "Knežev Arsenal",
  datumDetalj = "15/16 Februar",
  cena = "3000",
  onClickFun,
  onZvezdicaKlik = () => {}
}) {
  const [omiljeniDogadjajiId, setOmiljeniDogadjajiId] = useState([]);
  const token = sessionStorage.getItem("token");

  useEffect(() => {
    fetch(`${config.baseURL}/api/OmiljeniDogadjajiKontroler/VratiOmiljene`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then(res => res.json())
      .then((data) => {
        setOmiljeniDogadjajiId(data);
      })
      .catch((err) => {
        console.error("Greška prilikom vracanja ideva dogadjaja:", err);
      });
  }, []);

  const dodaj = (idDogadjaja) => {
    fetch(`${config.baseURL}/api/OmiljeniDogadjajiKontroler/Dodaj?dogadjajId=${idDogadjaja}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then(res => res.text())
      .then((data) => {
        console.log("Uspešno dodat u omiljene:", data);
        onZvezdicaKlik();
        fetch(`${config.baseURL}/api/OmiljeniDogadjajiKontroler/VratiOmiljene`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })
          .then(res => res.json())
          .then(data => setOmiljeniDogadjajiId(data))
          .catch(err => console.error(err));
      })
      .catch((err) => {
        console.error("Greška prilikom dodavanja u omiljene:", err);
      });
  };
  const ukloni = (idDogadjaja) => {
    fetch(`${config.baseURL}/api/OmiljeniDogadjajiKontroler/UkloniOmiljeni?dogadjajId=${idDogadjaja}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then(res => res.text())
      .then((data) => {
        console.log("Uspešno uklonjen u omiljene:", data);
        onZvezdicaKlik();
        fetch(`${config.baseURL}/api/OmiljeniDogadjajiKontroler/VratiOmiljene`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })
          .then(res => res.json())
          .then(data => setOmiljeniDogadjajiId(data))
          .catch(err => console.error(err));
      })
      .catch((err) => {
        console.error("Greška prilikom brisanja u omiljene:", err);
      });
  };
  

  // Izračunaj da li je ovaj događaj omiljeni
  const Checkovan = omiljeniDogadjajiId.includes(id);

  return (
    <div className={`event-card ${Checkovan ? "Checkovan" : ""}`} onClick={onClickFun}>
      <div
  className="zvezdica"
  onClick={(e) => {
    e.stopPropagation();
    if (Checkovan) {
      ukloni(id);
    } else {
      dodaj(id);
    }
  }}
>
  {Checkovan ? "★" : "☆"}
</div>


      <div className="event-card-bg" style={{ backgroundImage: `url(${image})` }} />
      
      <div className="event-card-hover">
        <div className="event-card-tip">{tip}</div>
        <div className="event-card-details">
          <span><GrLocation /> {lokacija}</span>
          <span><FaCalendarDays /> {datumDetalj}</span>
        </div>
        <div className="event-card-vecod">
          {cena === "Besplatno" ? (
            <p><span>{cena}</span></p>
          ) : (
            <p>Već od <span>{cena} rsd</span></p>
          )}
        </div>
      </div>

      <div className="event-card-title">{title}</div>
      <div className="event-card-date">{date}</div>
    </div>
  );
}

