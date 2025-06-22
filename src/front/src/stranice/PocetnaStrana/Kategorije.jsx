import { Link } from 'react-router-dom';
import './Kategorije.css';
import koncerti from './slike/concert.jpg';
import javninastup from './slike/office.webp';
import sport from './slike/jokic.png';
import umetnost from './slike/slika1.png';
import planinarenje from './slike/tara.jpg';


function Categories() {
  const categories = [
    { img: koncerti, label: 'Koncerti', path: '/dogadjaji' },
    { img: javninastup, label: 'Javni nastupi', path: '/dogadjaji' },
    { img: sport, label: 'Sport', path: '/dogadjaji' },
    { img: umetnost, label: 'Kultura', path: '/dogadjaji' },
    { img: planinarenje, label: 'Planinarenje', path: '/dogadjaji' },
  ];

  return (
    <section className="categories-section">
      <h2>Istražite kategorije</h2>
      <div className="categories-list">
        {categories.map((cat, index) => (
          <Link to={cat.path} key={index} className="category-item">
            <img src={cat.img} alt={cat.label} />
            <div className="label">{cat.label}</div>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default Categories;
