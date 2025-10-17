import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Play, Pause } from 'lucide-react';

// Sample slide data
const slidesData = [
  { id: 1, title: "Morning Light", subtitle: "A new day begins", ctaText: "Read More", ctaUrl: "/story/1", imageId: 1015, alt: "sunrise over lake" },
  { id: 2, title: "Ocean Waves", subtitle: "The rhythm of nature", ctaText: "Explore", ctaUrl: "/story/2", imageId: 1018, alt: "ocean waves crashing" },
  { id: 3, title: "Mountain Peak", subtitle: "Reach new heights", ctaText: "Discover", ctaUrl: "/story/3", imageId: 1019, alt: "mountain summit" },
  { id: 4, title: "City Lights", subtitle: "Urban symphony", ctaText: "View More", ctaUrl: "/story/4", imageId: 1020, alt: "city skyline at night" },
  { id: 5, title: "Forest Path", subtitle: "Journey into wilderness", ctaText: "Learn More", ctaUrl: "/story/5", imageId: 1024, alt: "forest trail" },
  { id: 6, title: "Desert Dunes", subtitle: "Endless horizons", ctaText: "See More", ctaUrl: "/story/6", imageId: 1025, alt: "desert sand dunes" },
  { id: 7, title: "Northern Lights", subtitle: "Nature's light show", ctaText: "Experience", ctaUrl: "/story/7", imageId: 1026, alt: "aurora borealis" }
];

const HeroCarousel = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [translateX, setTranslateX] = useState(0);
  const [theme, setTheme] = useState('dark');
  const intervalRef = useRef(null);
  const trackRef = useRef(null);
  const announcerRef = useRef(null);
  const touchStartRef = useRef(0);

  const totalSlides = slidesData.length;

  // Check for reduced motion preference
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Announce slide changes to screen readers
  const announceSlide = useCallback((index) => {
    if (announcerRef.current) {
      const slide = slidesData[index];
      announcerRef.current.textContent = `Slide ${index + 1} of ${totalSlides}: ${slide.title}`;
    }
  }, [totalSlides]);

  // Navigate to specific slide
  const goTo = useCallback((index) => {
    const newIndex = Math.max(0, Math.min(index, totalSlides - 1));
    setCurrentSlide(newIndex);
    announceSlide(newIndex);
  }, [totalSlides, announceSlide]);

  // Next slide with proper wrapping
  const next = useCallback(() => {
    setCurrentSlide((prev) => {
      const nextIndex = (prev + 1) % totalSlides;
      announceSlide(nextIndex);
      return nextIndex;
    });
  }, [totalSlides, announceSlide]);

  // Previous slide with proper wrapping
  const prev = useCallback(() => {
    setCurrentSlide((prev) => {
      const prevIndex = (prev - 1 + totalSlides) % totalSlides;
      announceSlide(prevIndex);
      return prevIndex;
    });
  }, [totalSlides, announceSlide]);

  // Auto-play functionality - FIXED
  useEffect(() => {
    // Clear any existing interval
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    // Only start autoplay if conditions are met
    if (isPlaying && !prefersReducedMotion && totalSlides > 1) {
      intervalRef.current = setInterval(() => {
        setCurrentSlide((prev) => {
          const nextIndex = (prev + 1) % totalSlides;
          return nextIndex;
        });
      }, 5000);
    }

    // Cleanup on unmount or when dependencies change
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isPlaying, prefersReducedMotion, totalSlides]);

  // Announce when slide changes
  useEffect(() => {
    announceSlide(currentSlide);
  }, [currentSlide, announceSlide]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      
      switch (e.key) {
        case 'ArrowLeft':
          e.preventDefault();
          prev();
          break;
        case 'ArrowRight':
          e.preventDefault();
          next();
          break;
        case 'Home':
          e.preventDefault();
          goTo(0);
          break;
        case 'End':
          e.preventDefault();
          goTo(totalSlides - 1);
          break;
        case ' ':
          e.preventDefault();
          setIsPlaying(p => !p);
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [prev, next, goTo, totalSlides]);

  // Touch/pointer handlers for swipe
  const handlePointerDown = (e) => {
    setIsDragging(true);
    const clientX = e.clientX || e.touches?.[0]?.clientX || 0;
    setStartX(clientX);
    touchStartRef.current = clientX;
    // Pause autoplay during drag
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
  };

  const handlePointerMove = (e) => {
    if (!isDragging) return;
    const currentX = e.clientX || e.touches?.[0]?.clientX || 0;
    const diff = currentX - startX;
    setTranslateX(diff);
  };

  const handlePointerUp = (e) => {
    if (!isDragging) return;
    setIsDragging(false);
    
    const endX = e.clientX || e.changedTouches?.[0]?.clientX || touchStartRef.current;
    const diff = endX - touchStartRef.current;
    const threshold = 50;

    if (Math.abs(diff) > threshold) {
      if (diff > 0) {
        prev();
      } else {
        next();
      }
    }
    
    setTranslateX(0);
    
    // Resume autoplay after drag if it was playing
    if (isPlaying && !prefersReducedMotion) {
      intervalRef.current = setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % totalSlides);
      }, 5000);
    }
  };

  // Pause on hover/focus
  const handleMouseEnter = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
  };

  const handleMouseLeave = () => {
    if (isPlaying && !prefersReducedMotion && totalSlides > 1) {
      intervalRef.current = setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % totalSlides);
      }, 5000);
    }
  };

  const toggleTheme = () => {
    setTheme(t => t === 'dark' ? 'light' : 'dark');
  };

  if (totalSlides === 0) {
    return <div className="flex items-center justify-center h-screen text-gray-400">No slides available</div>;
  }

  return (
    <div className={`relative w-full h-screen overflow-hidden ${theme === 'dark' ? 'bg-gray-900' : 'bg-gray-100'}`}>
      {/* Screen reader announcer */}
      <div 
        ref={announcerRef}
        className="sr-only" 
        role="status" 
        aria-live="polite" 
        aria-atomic="true"
      />

      {/* Main carousel */}
      <section
        id="hero-carousel"
        className="relative w-full h-full"
        role="region"
        aria-label="Featured stories carousel"
        aria-roledescription="carousel"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        {/* Carousel track */}
        <div
          ref={trackRef}
          className="relative w-full h-full"
          style={{
            transform: `translateX(calc(-${currentSlide * 100}% + ${translateX}px))`,
            transition: isDragging ? 'none' : 'transform 500ms ease-out',
            willChange: 'transform'
          }}
          onMouseDown={handlePointerDown}
          onMouseMove={handlePointerMove}
          onMouseUp={handlePointerUp}
          onMouseLeave={handlePointerUp}
          onTouchStart={handlePointerDown}
          onTouchMove={handlePointerMove}
          onTouchEnd={handlePointerUp}
        >
          <div className="flex h-full">
            {slidesData.map((slide, index) => {
              const isActive = index === currentSlide;

              return (
                <article
                  key={slide.id}
                  className="relative flex-shrink-0 w-full h-full"
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`Slide ${index + 1} of ${totalSlides}`}
                  aria-hidden={!isActive}
                >
                  {/* Image */}
                  <img
                    src={`https://picsum.photos/id/${slide.imageId}/1600/900`}
                    alt={slide.alt}
                    loading={index === 0 ? 'eager' : 'lazy'}
                    className="absolute inset-0 w-full h-full object-cover"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.nextElementSibling.style.display = 'flex';
                    }}
                  />
                  
                  {/* Image fallback */}
                  <div className="hidden absolute inset-0 items-center justify-center bg-gray-800 text-white">
                    <div className="text-center">
                      <div className="text-6xl mb-4">📷</div>
                      <p className="text-lg">Image failed to load</p>
                    </div>
                  </div>

                  {/* Overlay gradient */}
                  <div 
                    className={`absolute inset-0 ${
                      theme === 'dark' 
                        ? 'bg-gradient-to-t from-black/70 via-black/20 to-transparent' 
                        : 'bg-gradient-to-t from-gray-900/70 via-gray-900/20 to-transparent'
                    }`}
                  />

                  {/* Content overlay */}
                  <div className={`absolute inset-0 flex flex-col justify-end p-8 md:p-12 lg:p-16 transition-opacity duration-500 ${
                    isActive ? 'opacity-100' : 'opacity-0 pointer-events-none'
                  }`}>
                    <div className="max-w-4xl">
                      <h2 className={`text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4 ${
                        !prefersReducedMotion && isActive ? 'animate-fadeIn' : ''
                      }`}>
                        {slide.title}
                      </h2>
                      <p className={`text-xl md:text-2xl text-gray-200 mb-6 ${
                        !prefersReducedMotion && isActive ? 'animate-fadeIn' : ''
                      }`} style={{ animationDelay: '0.2s' }}>
                        {slide.subtitle}
                      </p>
                      <button
                        className={`px-8 py-3 bg-white text-gray-900 font-semibold rounded-lg hover:bg-gray-100 transition-colors focus:outline-none focus:ring-4 focus:ring-white/50 ${
                          !prefersReducedMotion && isActive ? 'animate-fadeIn' : ''
                        }`}
                        style={{ animationDelay: '0.4s' }}
                        aria-label={`${slide.ctaText} for ${slide.title}`}
                        tabIndex={isActive ? 0 : -1}
                      >
                        {slide.ctaText}
                      </button>
                    </div>
                  </div>

                  {/* Slide counter (SR only) */}
                  <span className="sr-only">
                    Slide {index + 1} of {totalSlides}
                  </span>
                </article>
              );
            })}
          </div>
        </div>

        {/* Navigation buttons */}
        {totalSlides > 1 && (
          <>
            <button
              onClick={prev}
              className={`absolute left-4 top-1/2 -translate-y-1/2 p-3 rounded-full ${
                theme === 'dark' ? 'bg-white/10 hover:bg-white/20' : 'bg-black/10 hover:bg-black/20'
              } backdrop-blur-sm transition-all focus:outline-none focus:ring-4 focus:ring-white/50 z-10`}
              aria-label="Previous slide"
            >
              <ChevronLeft className="w-6 h-6 text-white" />
            </button>

            <button
              onClick={next}
              className={`absolute right-4 top-1/2 -translate-y-1/2 p-3 rounded-full ${
                theme === 'dark' ? 'bg-white/10 hover:bg-white/20' : 'bg-black/10 hover:bg-black/20'
              } backdrop-blur-sm transition-all focus:outline-none focus:ring-4 focus:ring-white/50 z-10`}
              aria-label="Next slide"
            >
              <ChevronRight className="w-6 h-6 text-white" />
            </button>
          </>
        )}

        {/* Pagination dots */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2 z-10">
          {slidesData.map((_, index) => (
            <button
              key={index}
              onClick={() => goTo(index)}
              className={`w-2 h-2 rounded-full transition-all focus:outline-none focus:ring-2 focus:ring-white/50 ${
                index === currentSlide 
                  ? 'bg-white w-8' 
                  : theme === 'dark' ? 'bg-white/40 hover:bg-white/60' : 'bg-black/40 hover:bg-black/60'
              }`}
              aria-label={`Go to slide ${index + 1}`}
              aria-current={index === currentSlide ? 'true' : 'false'}
            />
          ))}
        </div>

        {/* Slide counter (desktop) */}
        <div className="hidden md:block absolute bottom-8 right-8 text-white font-mono text-sm z-10">
          <span className="text-2xl font-bold">{String(currentSlide + 1).padStart(2, '0')}</span>
          <span className="text-white/60"> / {String(totalSlides).padStart(2, '0')}</span>
        </div>

        {/* Play/Pause button */}
        {totalSlides > 1 && (
          <button
            onClick={() => setIsPlaying(p => !p)}
            className={`absolute top-8 right-8 p-3 rounded-full ${
              theme === 'dark' ? 'bg-white/10 hover:bg-white/20' : 'bg-black/10 hover:bg-black/20'
            } backdrop-blur-sm transition-all focus:outline-none focus:ring-4 focus:ring-white/50 z-10`}
            aria-label={isPlaying ? 'Pause autoplay' : 'Start autoplay'}
            aria-pressed={isPlaying}
          >
            {isPlaying ? (
              <Pause className="w-5 h-5 text-white" />
            ) : (
              <Play className="w-5 h-5 text-white" />
            )}
          </button>
        )}

        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className={`absolute top-8 left-8 px-4 py-2 rounded-full text-sm font-medium ${
            theme === 'dark' 
              ? 'bg-white/10 hover:bg-white/20 text-white' 
              : 'bg-black/10 hover:bg-black/20 text-black'
          } backdrop-blur-sm transition-all focus:outline-none focus:ring-4 focus:ring-white/50 z-10`}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
        >
          {theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
        </button>
      </section>

      {/* Instructions overlay */}
      <div className={`absolute bottom-24 left-1/2 -translate-x-1/2 text-center text-sm ${
        theme === 'dark' ? 'text-white/60' : 'text-black/60'
      } z-10 hidden md:block`}>
        <p>Use ← → keys to navigate • Space to pause • Swipe on mobile</p>
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-fadeIn {
          animation: fadeIn 0.6s ease-out forwards;
          opacity: 0;
        }

        .sr-only {
          position: absolute;
          width: 1px;
          height: 1px;
          padding: 0;
          margin: -1px;
          overflow: hidden;
          clip: rect(0, 0, 0, 0);
          white-space: nowrap;
          border-width: 0;
        }

        @media (prefers-reduced-motion: reduce) {
          * {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>
    </div>
  );
};

export default HeroCarousel;