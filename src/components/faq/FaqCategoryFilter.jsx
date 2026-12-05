export function FaqCategoryFilter({ categories, selectedCategory, onSelectCategory }) {
  return (
    <div className="faq-category-filter" role="group" aria-label="Filtrar dúvidas por categoria">
      {categories.map((category) => (
        <button
          key={category}
          type="button"
          className={`faq-category-pill${selectedCategory === category ? ' is-active' : ''}`}
          aria-pressed={selectedCategory === category}
          onClick={() => onSelectCategory(category)}
        >
          {category}
        </button>
      ))}
    </div>
  );
}
