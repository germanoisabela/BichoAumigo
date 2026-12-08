import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, PawPrint } from 'lucide-react';

const SLIDES = [
  {
    kicker: 'Um novo amigo está esperando',
    headline: 'Não compre, adote!',
    description: 'Encontre seu companheiro para a vida.',
    image:
      'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=1200&q=85',
    imageAlt: 'Cachorro caramelo alegre olhando para a câmera',
  },
  {
    kicker: 'Amor em cada ronronar',
    headline: 'Adote um gatinho.',
    description: 'Dê um lar seguro e cheio de carinho.',
    image:
      'https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=1200&q=85',
    imageAlt: 'Gato descansando em um ambiente iluminado',
  },
  {
    kicker: 'Não pode adotar agora?',
    headline: 'Apadrinhe um pet.',
    description: 'Ajude com alimentação, vacinas e cuidados.',
    image:
      'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=1200&q=85',
    imageAlt: 'Filhote de cachorro sentado em um pátio',
  },
  {
    kicker: 'Apoie quem cuida',
    headline: 'Conheça nossas ONGs.',
    description: 'Conectamos você a abrigos e protetores verificados.',
    image:
      'https://images.unsplash.com/photo-1450778869180-41d0601e046e?auto=format&fit=crop&w=1200&q=85',
    imageAlt: 'Cachorro e gato juntos em um espaço acolhedor',
  },
  {
    kicker: 'Um compromisso para a vida',
    headline: 'Adoção responsável.',
    description: 'Transforme a história de um animalzinho hoje.',
    image:
      'https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=1200&q=85',
    imageAlt: 'Cachorro adulto de pelagem escura e focinho grisalho',
  },
];

export function HeroBannerCarousel({ onFindPet }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const reduceMotion =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      document.documentElement.dataset.reduceMotion === 'true';
    if (paused || reduceMotion) return undefined;

    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % SLIDES.length);
    }, 5000);

    return () => window.clearInterval(timer);
  }, [paused]);

  function showSlide(index) {
    setActiveIndex((index + SLIDES.length) % SLIDES.length);
  }

  return (
    <section
      className="adoption-banner"
      aria-label="Encontre um amigo para adotar"
      aria-roledescription="carrossel"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false);
      }}
    >
      <div className="banner-slides" aria-live="polite">
        {SLIDES.map((slide, index) => {
          const isActive = index === activeIndex;

          return (
            <article
              className={`banner-slide${isActive ? ' is-active' : ''}`}
              key={slide.kicker}
              aria-hidden={!isActive}
              inert={!isActive}
            >
              <div className="banner-copy">
                <p className="banner-kicker">{slide.kicker}</p>
                <h1>{slide.headline}</h1>
                <p>{slide.description}</p>
                <button className="banner-link" type="button" onClick={onFindPet}>
                  Encontrar meu pet <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
                </button>
              </div>
              <img className="banner-image" src={slide.image} alt={slide.imageAlt} />
              <span className="banner-paw" aria-hidden="true">
                <PawPrint size={20} strokeWidth={1.75} aria-hidden="true" />
              </span>
            </article>
          );
        })}
      </div>

      <button
        className="banner-arrow banner-arrow-previous"
        type="button"
        aria-label="Banner anterior"
        onClick={() => showSlide(activeIndex - 1)}
      >
        <ArrowLeft size={16} strokeWidth={1.75} aria-hidden="true" />
      </button>
      <button
        className="banner-arrow banner-arrow-next"
        type="button"
        aria-label="Próximo banner"
        onClick={() => showSlide(activeIndex + 1)}
      >
        <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
      </button>
      <div className="banner-dots" role="group" aria-label="Escolher banner">
        {SLIDES.map((slide, index) => (
          <button
            className={`banner-dot${index === activeIndex ? ' is-active' : ''}`}
            key={slide.kicker}
            type="button"
            aria-label={`Mostrar banner ${index + 1}: ${slide.kicker}`}
            aria-current={index === activeIndex ? 'true' : undefined}
            onClick={() => showSlide(index)}
          />
        ))}
      </div>
    </section>
  );
}
