
import SearchBar from './SearchBar';
import Heder from '../../komponente/Heder';
import Kategorije from './Kategorije';
import Aktivizam from './Aktivizam';
import Footer from '../../komponente/Footer'
import InteresovanjaZuto from '../../komponente/DogadjajiInteresovanja';
import './Aktivizam.css'
import KarticaSaDogadjajem from './KarticaSaDogadjajem';


function PocetnaStrana() {
  return (
    
    <div id='pocetna'>
      <div>
      <Heder></Heder>
      <SearchBar/>
      <Kategorije/>
      <Aktivizam/>
      <InteresovanjaZuto/>
      <KarticaSaDogadjajem/>
      </div>
      <Footer></Footer>
    </div>
  );
}

export default PocetnaStrana;