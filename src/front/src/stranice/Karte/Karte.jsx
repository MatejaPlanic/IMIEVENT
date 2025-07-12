import HederLogovan from '../../komponente/HederLogovan';
import KupljenaKarta from '../../komponente/KupljenaKarta';
import "./Karte.css";

function Karte() {
  return (

    <div>
      <HederLogovan></HederLogovan>
        <h1 className="naslov-karte">Vaše karte</h1>
        <div className="karte">
          <KupljenaKarta
            ime="Mateja Planić"
            brojNarudzbenice="CLD09738PL"
            datum="15. Novembar 2023"
            vreme="21:00 h"
            sediste="23"
            sektor="Zapadni"
          />
          <KupljenaKarta
            ime="Mateja Planić"
            brojNarudzbenice="CLD09738PL"
            datum="15. Novembar 2023"
            vreme="21:00 h"
            sediste="23"
            sektor="Zapadni"
          />
          <KupljenaKarta
            ime="Mateja Planić"
            brojNarudzbenice="CLD09738PL"
            datum="15. Novembar 2023"
            vreme="21:00 h"
            sediste="23"
            sektor="Zapadni"
          />
          <KupljenaKarta
            ime="Mateja Planić"
            brojNarudzbenice="CLD09738PL"
            datum="15. Novembar 2023"
            vreme="21:00 h"
            sediste="23"
            sektor="Zapadni"
          />
          <KupljenaKarta
            ime="Mateja Planić"
            brojNarudzbenice="CLD09738PL"
            datum="15. Novembar 2023"
            vreme="21:00 h"
            sediste="23"
            sektor="Zapadni"
          />
        </div>
        

    </div>
    
  );
}

export default Karte;