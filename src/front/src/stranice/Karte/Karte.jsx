import HederLogovan from '../../komponente/HederLogovan';
import KupljenaKarta from '../../komponente/KupljenaKarta';

function Karte() {
  return (
    <>
        <HederLogovan></HederLogovan>
        <KupljenaKarta
        ime="Mateja Planić"
        brojNarudzbenice="CLD09738PL"
        datum="15. Novembar 2023"
        vreme="21:00 h"
        sediste="23"
        sektor="Zapadni"
      />
    
    </>
  );
}

export default Karte;