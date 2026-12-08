import { Link } from 'react-router';
import { CATEGORIES } from '../../pets/constants/categories';

const CATEGORY_IMAGES = {
  Cachorro:
    'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=240&h=240&q=80',
  Gato: 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=240&h=240&q=80',
  Ave: 'https://images.unsplash.com/photo-1452570053594-1b985d6ea890?auto=format&fit=crop&w=240&h=240&q=80',
  Peixe:
    'https://images.unsplash.com/photo-1524704654690-b56c05c78a00?auto=format&fit=crop&w=240&h=240&q=80',
};

export function CategorySelector() {
  return (
    <nav className="category-list" aria-label="Navegar por categorias">
      {CATEGORIES.map((item) => {
        const image = CATEGORY_IMAGES[item.name];

        return (
          <Link
            className="category-button"
            key={item.name}
            to={`/categorias/${item.slug}`}
            aria-label={`Ver categoria: ${item.label}`}
          >
            <span className={`category-icon${image ? ' has-image' : ''}`} aria-hidden="true">
              {image ? (
                <img src={image} alt="" loading="lazy" />
              ) : (
                <item.icon size={20} strokeWidth={1.75} aria-hidden="true" />
              )}
            </span>
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
