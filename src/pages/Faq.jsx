import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { FaqAccordionItem } from '../components/faq/FaqAccordionItem';
import { FaqCategoryFilter } from '../components/faq/FaqCategoryFilter';
import { FaqContactBanner } from '../components/faq/FaqContactBanner';
import { FaqHeader } from '../components/faq/FaqHeader';
import { FAQ_CATEGORIES, FAQ_ITEMS } from '../data/faqItems';
import './Faq.css';

const ALL_CATEGORIES = FAQ_CATEGORIES[0];

function normalizeText(value) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('pt-BR');
}

export function Faq() {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(ALL_CATEGORIES);
  const [expandedItems, setExpandedItems] = useState(() => new Set());

  const filteredItems = useMemo(() => {
    const query = normalizeText(search.trim());

    return FAQ_ITEMS.filter((item) => {
      const matchesCategory =
        selectedCategory === ALL_CATEGORIES || item.category === selectedCategory;
      const searchableText = normalizeText(`${item.question} ${item.answer} ${item.category}`);
      return matchesCategory && (!query || searchableText.includes(query));
    });
  }, [search, selectedCategory]);

  function toggleItem(id) {
    setExpandedItems((current) => {
      const next = new Set(current);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  function clearFilters() {
    setSearch('');
    setSelectedCategory(ALL_CATEGORIES);
  }

  return (
    <main className="faq-page">
      <FaqHeader search={search} onSearchChange={setSearch} />

      <section className="faq-content" aria-labelledby="faq-list-title">
        <div className="faq-section-heading">
          <div>
            <p className="faq-eyebrow">Respostas para cada etapa</p>
            <h2 id="faq-list-title">Perguntas frequentes</h2>
          </div>
          <p className="faq-result-count" aria-live="polite">
            {filteredItems.length}{' '}
            {filteredItems.length === 1 ? 'resposta encontrada' : 'respostas encontradas'}
          </p>
        </div>

        <FaqCategoryFilter
          categories={FAQ_CATEGORIES}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
        />

        {filteredItems.length > 0 ? (
          <div className="faq-list">
            {filteredItems.map((item) => (
              <FaqAccordionItem
                key={item.id}
                item={item}
                expanded={expandedItems.has(item.id)}
                onToggle={() => toggleItem(item.id)}
              />
            ))}
          </div>
        ) : (
          <div className="faq-empty-state" role="status">
            <Search size={20} strokeWidth={1.75} aria-hidden="true" />
            <h3>Não encontramos essa resposta</h3>
            <p>Tente outras palavras ou escolha uma categoria diferente.</p>
            <button type="button" onClick={clearFilters}>
              Limpar busca e filtros
            </button>
          </div>
        )}
      </section>

      <FaqContactBanner />
    </main>
  );
}
