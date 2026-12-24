import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { gsap } from 'gsap';
import useGsap from '../hooks/useGsap';
import useInfiniteScroll from '../hooks/useInfiniteScroll';
import details from '../data/Detail.json';
import { fetchProductsByCategory } from '../config';
import { getProductImageAppearance, getRotationScale } from '../utils/cardAppearance';



// NOTE: image groups are generated ahead of time by scripts/generateImageList.js
// the client will fetch `/invitations.json` containing an array of {index, paths}.

// Small carousel component that auto-rotates through `images`.
const CardCarousel = ({
  images = [],
  alt = '',
  interval = 2500,
  onHoverAdvance,
  appearances = {},
}) => {
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!images || images.length <= 1) return;
    if (paused) return;

    const id = setInterval(() => {
      setIdx((p) => (p + 1) % images.length);
    }, interval);

    return () => clearInterval(id);
  }, [images, interval, paused]);

  const activeIdx = images.length ? idx % images.length : 0;
  const appearance = appearances[images[activeIdx]] || {
    rotation: 0,
    backgroundColor: '#f1f5f9',
  };

  return (
    <img
      src={images[activeIdx]}
      alt={alt}
      className="w-full h-full object-contain"
      style={{
        backgroundColor: appearance.backgroundColor,
        transform: `rotate(${appearance.rotation}deg) scale(${getRotationScale(appearance.rotation, 2 / 3)})`,
      }}
      loading="lazy"
      onMouseEnter={() => {
        if (onHoverAdvance) onHoverAdvance();
        if (images && images.length > 1) setIdx((p) => (p + 1) % images.length);
        setPaused(true);
      }}
      onMouseLeave={() => setPaused(false)}
    />
  );
};

const mapInvitationProducts = (products, offset = 0) => products.map((product, index) => {
  const paths = product.mediaUrls.slice(0, 3);
  return {
    index: offset + index + 1,
    id: product._id,
    paths,
    title: product.title,
    imageAppearances: Object.fromEntries(
      paths.map((mediaUrl) => [
        mediaUrl,
        getProductImageAppearance(product, mediaUrl),
      ])
    ),
  };
});

const invitationCategories = [
  { value: 'all', label: 'All' },
  { value: 'diaries', label: 'Dairies' },
  { value: 'envelope', label: 'Envelope' },
  { value: 'designer-cards', label: 'Designer Cards' },
  { value: 'ready-made-cards', label: 'ReadyMade Cards' },
];

const InvitationCards = () => {
  useGsap();
  const [searchParams] = useSearchParams();
  const search = searchParams.get('search') || '';
  const [category, setCategory] = useState(searchParams.get('category') || 'all');
  const [visibleCount, setVisibleCount] = useState(20);
  const [isLoading, setIsLoading] = useState(false);
  // images: { index, paths, variantsLoaded }
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loadError, setLoadError] = useState('');
  const [loadMoreError, setLoadMoreError] = useState('');
  const [reloadCount, setReloadCount] = useState(0);
  const loadingMoreRef = useRef(false);
  const requestIdRef = useRef(0);
  

  // load products from backend API
  useEffect(() => {
    const requestId = ++requestIdRef.current;
    loadingMoreRef.current = false;

    const loadImages = async () => {
      setLoading(true);
      setIsLoading(false);
      setVisibleCount(20);
      setPage(1);
      setTotalPages(1);
      setLoadError('');
      setLoadMoreError('');
      try {
        let data;
        if (category === 'all') {
          const categories = ['invitation', ...invitationCategories.slice(1).map((item) => item.value)];
          const results = await Promise.all(
            categories.map((item) => fetchProductsByCategory(item, 1, 100, search))
          );
          const products = results.flatMap((result) => result.products || []);
          data = {
            products,
            pagination: { totalPages: 1, total: products.length },
          };
        } else {
          data = await fetchProductsByCategory(category, 1, 100, search);
        }
        if (requestId !== requestIdRef.current) return;
        if (!Number.isFinite(data.pagination?.totalPages)) {
          throw new Error('The server returned an invalid pagination response.');
        }
        setImages(mapInvitationProducts(data.products));
        setTotalPages(data.pagination?.totalPages || 1);
      } catch (e) {
        if (requestId !== requestIdRef.current) return;
        console.error('Failed to load invitation list', e);
        setLoadError('Could not load invitation cards. Please try again.');
      } finally {
        if (requestId === requestIdRef.current) setLoading(false);
      }
    };
    loadImages();

    return () => {
      if (requestId === requestIdRef.current) requestIdRef.current += 1;
    };
  }, [reloadCount, search, category]);
  
  // images now is an array of groups: { index, paths: [...] }
  const filteredItems = images.map((group, idx) => ({
    index: group.index,
    id: group.id,
    srcs: group.paths,
    imageAppearances: group.imageAppearances,
    src: group.paths[0] || '',
    code: `SFC-${1101 + idx}`,
    name: group.title || `Design ${idx + 1}`,
    description: details.length ? details[idx % details.length] : ''
  }));
  
  const containerRef = useRef(null);
  const cardRefs = useRef([]);

  const loadMoreItems = useCallback(() => {
    if (loadingMoreRef.current || isLoading) return;

    if (visibleCount < filteredItems.length) {
      setVisibleCount((prev) => Math.min(prev + 20, filteredItems.length));
      return;
    }

    if (page >= totalPages) return;

    loadingMoreRef.current = true;
    setIsLoading(true);
    setLoadMoreError('');
    const nextPage = page + 1;
    const requestId = requestIdRef.current;
    fetchProductsByCategory(category, nextPage, 100, search)
      .then((data) => {
        if (requestId !== requestIdRef.current) return;
        if (!Number.isFinite(data.pagination?.totalPages)) {
          throw new Error('The server returned an invalid pagination response.');
        }
        const nextProducts = mapInvitationProducts(data.products, images.length);
        const knownIds = new Set(images.map((item) => item.id));
        const uniqueProducts = nextProducts.filter((item) => !knownIds.has(item.id));
        setImages((current) => [...current, ...uniqueProducts]);
        setVisibleCount((count) => count + Math.min(20, uniqueProducts.length));
        setPage(nextPage);
        setTotalPages(data.pagination.totalPages);
      })
      .catch((error) => {
        if (requestId !== requestIdRef.current) return;
        console.error('Failed to load more invitation cards', error);
        setLoadMoreError('Could not load more cards. Please try again.');
      })
      .finally(() => {
        if (requestId === requestIdRef.current) {
          loadingMoreRef.current = false;
          setIsLoading(false);
        }
      });
  }, [filteredItems.length, images, isLoading, page, search, totalPages, visibleCount, category]);

  const sentinelRef = useInfiniteScroll({
    enabled: !loading && filteredItems.length > 0,
    onLoadMore: loadMoreItems,
    hasMore: visibleCount < filteredItems.length || page < totalPages,
    isLoading,
    rootMargin: '400px',
    threshold: 0.1,
  });

  useEffect(() => {
    if (visibleCount > filteredItems.length) {
      setVisibleCount(filteredItems.length);
    }
  }, [filteredItems.length, visibleCount]);

  useEffect(() => {
    if (!containerRef.current || loading) return;

    // animate each card separately when it scrolls into view
    const cards = cardRefs.current.filter(Boolean);
    cards.forEach((card) => {
      gsap.fromTo(
        card,
        { y: 50, opacity: 0, scale: 0.95 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.6,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: card,
            start: 'top 85%',
            toggleActions: 'play none none none',
          },
        }
      );
    });

    // no loaded flag; re-run when new cards appear
  }, [loading, filteredItems.length, visibleCount]);

  if (loading) {
    return (
      <section className="py-12 bg-slate-100">
        <div className="max-w-6xl mx-auto px-6">
          <div className="bg-white slider-card rounded-2xl overflow-hidden">
            <div className="p-10 lg:p-14">
              <div className="text-center mb-12">
                <h2 className="display-serif text-4xl lg:text-5xl leading-tight tracking-tight text-slate-900 mb-4">
                  Our Complete Wedding Invitation Collection
                </h2>
              </div>
              <div className="flex justify-center items-center py-20">
                <div className="text-center">
                  <div className="animate-spin text-4xl mb-4">âŸ³</div>
                  <p className="text-slate-600">Loading available designs...</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-12 bg-slate-100">
      <div className="max-w-6xl mx-auto px-6" ref={containerRef}>
        <div className="bg-white slider-card rounded-2xl overflow-hidden">
          <div className="p-10 lg:p-14">
            <div className="text-center mb-12">
              <h2 className="display-serif text-4xl lg:text-5xl leading-tight tracking-tight text-slate-900 mb-4">
                Our Complete Wedding Invitation Collection
              </h2>
              <p className="text-lg text-slate-600 max-w-2xl mx-auto">
                Explore our full range of exquisite wedding invitations, each crafted with elegance and attention to detail. Click on any design to connect with us.
              </p>
            </div>

            <div className="mb-10 flex flex-wrap justify-center gap-3">
              {invitationCategories.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setCategory(item.value)}
                  aria-pressed={category === item.value}
                  className={`rounded-full border px-5 py-2.5 text-sm font-semibold transition-all ${
                    category === item.value
                      ? 'border-slate-900 bg-slate-900 text-white shadow-md'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-400 hover:bg-white'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {loadError ? (
              <div className="py-16 text-center">
                <p role="alert" className="mb-4 text-red-600">{loadError}</p>
                <button
                  type="button"
                  onClick={() => setReloadCount((count) => count + 1)}
                  className="rounded-full bg-slate-700 px-6 py-3 text-white hover:bg-slate-800"
                >
                  Retry
                </button>
              </div>
            ) : (
            <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 lg:gap-8">
              {filteredItems.slice(0, visibleCount).map(({ srcs, code, name, id, index, imageAppearances }, idx) => (
                <div
                  key={idx}
                  ref={(el) => (cardRefs.current[idx] = el)}
                  className="flex flex-col items-center gap-3"
                >
                  <Link to={`/card/${index}?id=${id}`} className="block w-full">
                    <div
                      className="overflow-hidden rounded-2xl w-full aspect-[2/3] bg-slate-200 shadow-lg hover:shadow-xl transition-shadow duration-300 relative group"
                      style={{
                        backgroundColor: imageAppearances[srcs[0]]?.backgroundColor || '#f1f5f9',
                      }}
                    >
                      <CardCarousel
                        images={srcs}
                        alt={name}
                        appearances={imageAppearances}
                      />
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-4">
                        
                      </div>
                    </div>
                  </Link>
                  <div className="text-center">
                    <div className="text-xs text-slate-400">{code}</div>
                    <div className="text-sm font-semibold text-slate-700">{name}</div>
                  </div>
                </div>
              ))}
            </div>

            {(visibleCount < filteredItems.length || page < totalPages) && (
              <div ref={sentinelRef} className="text-center mt-12 py-8">
                {loadMoreError ? (
                  <div>
                    <p role="alert" className="mb-3 text-red-600">{loadMoreError}</p>
                    <button
                      type="button"
                      onClick={loadMoreItems}
                      className="rounded-full bg-slate-700 px-6 py-3 text-white hover:bg-slate-800"
                    >
                      Try again
                    </button>
                  </div>
                ) : isLoading ? (
                  <div className="inline-flex items-center gap-3 px-6 py-3 bg-slate-100 text-slate-700 rounded-full shadow-inner">
                    <span className="animate-spin">âŸ³</span>
                    Loading more designs...
                  </div>
                ) : (
                  <div className="text-slate-500">Scroll down to load more designs</div>
                )}
              </div>
            )}

            <div className="text-center mt-12">
              <p className="text-slate-600 mb-4">Need a custom design? Contact us for personalized wedding invitations.</p>
              
            </div>
            </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default InvitationCards;
