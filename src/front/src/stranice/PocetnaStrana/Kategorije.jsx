import { Link } from 'react-router-dom';
import './Kategorije.css';
import koncerti from './slike/concert.jpg';
import javninastup from './slike/office.webp';
import sport from './slike/jokic.png';
import umetnost from './slike/slika1.png';
import planinarenje from './slike/tara.jpg';
import { useNavigate } from "react-router-dom";


const categoryMap = {
    "Kultura": ["Koncerti", "Predstave", "Izložbe", "Filmske projekcije", "Festival"],
    "Edukacija": ["Radionice", "Konferencije", "Predavanja", "Kursevi", "Meetupi"],
    "Drustveno": ["Protesti", "Volontiranje", "Eko akcije", "Humanitarni događaji", "Marševi"],
    "Rekreacija": ["Joga u parku", "Sportski turniri", "Planinarenje", "Fitness događaji"],
    "Zabava": ["Sajmovi", "Žurke", "Modne revije", "Degustacije"],
  };

function Categories() {
  const navigate = useNavigate();
  const categories = [
    { img: koncerti, label: 'Zabava' },
    { img: javninastup, label: 'Edukacija' },
    { img: sport, label: 'Drustveno' },
    { img: umetnost, label: 'Kultura' },
    { img: planinarenje, label: 'Rekreacija' },
  ];

  const handleCategoryClick = (label) => {
    navigate("/dogadjaji", { state: { selectedCategories: categoryMap[label] } });
  };

  return (
    <section className="categories-section">
      <h2>Istražite kategorije</h2>
      <div className="categories-list">
        {categories.map((cat, index) => (
          <div key={index} className="category-item" onClick={() => handleCategoryClick(cat.label)}>
            <img src={cat.img} alt={cat.label} />
            <div className="label">{cat.label}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default Categories;
