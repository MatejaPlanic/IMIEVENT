import React from "react";
import { useNavigate } from "react-router-dom";

import Footer from "../../komponente/Footer";
import HeaderLogovan from "../../komponente/HederLogovan";
import { TbCalendarStar } from "react-icons/tb";
import { FaRegCalendarPlus } from "react-icons/fa6";
import "./NoviDogadjaj.css";
function NoviDogadjaj() {
  const navigate = useNavigate();
  return (
    <div className="app-root">
      <HeaderLogovan />
      <div className="sadrzaj">
        <div className="kreirajdogadjaj-bg">
        <div className="naslov-wrap">
          <button className="back-btn" onClick={() => navigate(-1)}>←</button>
          <h1 className="kreiraj-naslov">Šta kreiraš?</h1>
        </div>
        <div className="kartice-izbor">
          <div
            className="kartica"
            onClick={() => navigate("/kreiraj-dogadjaj")}
          >
            <TbCalendarStar size={85} className="kartica-ikonica" />
            <div className="kartica-tekst">Događaj</div>
          </div>
          <div
            className="kartica"
            onClick={() => navigate("/kreiraj-uslugu")}
          >
            <FaRegCalendarPlus size={85} className="kartica-ikonica" />
            <div className="kartica-tekst">Usluga</div>
          </div>
        </div>

      </div>
      </div>
      <Footer />
    </div>
  );
}

export default NoviDogadjaj;