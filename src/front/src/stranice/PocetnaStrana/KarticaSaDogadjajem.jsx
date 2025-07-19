import React from "react";
import "./KarticaSaDogadjajem.css";
import { GrLocation } from "react-icons/gr";
import { FaCalendarDays } from "react-icons/fa6";

const placeholder = "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=400&q=80";

export default function EventCard({
  image = placeholder,
  title = "Protest studenata u Kragujevcu",
  date = "15. Februar 2025.",
  tip = "Protest",
  lokacija = "Knežev Arsenal",
  datumDetalj = "15/16 Februar",
  cena = "3000",
  onClickFun,
}) {
  return (
    <div className="event-card" onClick={onClickFun}>
      <div className="event-card-bg" style={{ backgroundImage: `url(${image})` }} />
      <div className="event-card-hover">
        <div className="event-card-tip">{tip}</div>
        <div className="event-card-details">
          <span><GrLocation /> {lokacija}</span>
          <span><FaCalendarDays /> {datumDetalj}</span>
        </div>
        <div className="event-card-vecod">
          {(cena === "Besplatno") && <p><span>{cena}</span></p>}
          {(cena != "Besplatno") && <p>Već od <span>{cena} rsd</span></p>}
        </div>
      </div>
      <div className="event-card-title">{title}</div>
      <div className="event-card-date">{date}</div>
    </div>
  );
}
