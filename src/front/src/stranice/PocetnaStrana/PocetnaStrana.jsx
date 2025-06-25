
import SearchBar from './SearchBar';
import Heder from '../../komponente/Heder';
import Kategorije from './Kategorije';
import Aktivizam from './Aktivizam';
import InteresovanjaZuto from '../../komponente/DogadjajiInteresovanja';
import './Aktivizam.css'


function PocetnaStrana() {
  return (
    <div id='pocetna'>
      <Heder></Heder>
      <SearchBar/>
      <Kategorije/>
      <Aktivizam/>
      <InteresovanjaZuto/>
    </div>
  );
}

export default PocetnaStrana;