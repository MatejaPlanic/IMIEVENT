import React, { useState } from "react";
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  addMonths,
  subMonths,
  format,
  isSameMonth,
} from "date-fns";
import "./Kalendar.css";

const KalendarKomponenta = () => {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const handlePreviousMonth = () => {
    setCurrentMonth(subMonths(currentMonth, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(addMonths(currentMonth, 1));
  };

  const generateCalendarDays = (date) => {
  const start = startOfWeek(startOfMonth(date), { weekStartsOn: 0 });
  const end = endOfWeek(endOfMonth(date), { weekStartsOn: 0 });
  const days = [];
  let day = start;

  while (day <= end) {
    days.push(day);
    day = addDays(day, 1);
  }
  return days;
};

  const calendarDays = generateCalendarDays(currentMonth);

  return (
    <div id="kalendar">
      <div id="kalendar-header">
        <button onClick={handlePreviousMonth} id="dugme-levo">←</button>
        <h2 id="kalendar-naslov">{format(currentMonth, "MMMM yyyy")}</h2>
        <button onClick={handleNextMonth} id="dugme-desno">→</button>
      </div>
      
      <div id="kalendar-grid">
        {["Ned", "Pon", "Uto", "Sre", "Čet", "Pet", "Sub"].map((dan) => (
          <div key={dan} className="kalendar-dan-naslov">{dan}</div>
        ))}

        {calendarDays.map((dan) => (
          <div key={format(dan, "yyyy-MM-dd")} className={`kalendar-dan ${
              !isSameMonth(dan, currentMonth) ? "drugi-mesec" : ""
            }`}>
            {format(dan, "d")}
          </div>
        ))}
      </div>
    </div>
  );
};

export default KalendarKomponenta;
