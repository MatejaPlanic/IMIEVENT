
import SearchBar from './SearchBar';
import HederLogovan from '../../komponente/HederLogovan';
import Kategorije from './Kategorije';
import Aktivizam from './Aktivizam';
import InteresovanjaZuto from '../../komponente/DogadjajiInteresovanja';
import './Aktivizam.css'


function PocetnaLogovan() {
  return (
    <div id='pocetna'>
      <HederLogovan></HederLogovan>
      <SearchBar/>
      <Kategorije/>
      <Aktivizam/>
      <InteresovanjaZuto/>
    </div>
  );
}

export default PocetnaLogovan;