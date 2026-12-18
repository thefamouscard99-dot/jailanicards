import React, { useEffect, useState, useRef } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import details from '../data/Detail.json';
import { API_BASE_URL } from '../config';
import { formatDescription, isAuthenticated, getToken, updateProductAppearance } from '../utils/api';
import { getRotationScale } from '../utils/cardAppearance';


const ImageGallery = ({
  images = [],
  alt = '',
  rotation = 0,
  backgroundColor = '#f1f5f9',
  isAdmin = false,
  onRotationChange,
  onBackgroundColorChange,
  onSaveAppearance,
  savingAppearance = false,
  appearanceMessage = '',
  appearanceError = '',
}) => {
  const cleanImages = Array.isArray(images) ? Array.from(new Set(images)) : [];
  const [mainIdx, setMainIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [previewVisible, setPreviewVisible] = useState(false);
  const [cursorPosition, setCursorPosition] = useState({ x: 0.5, y: 0.5 });
  const containerRef = useRef(null);

  useEffect(() => {
    if (!cleanImages || cleanImages.length <= 1) return;
    if (paused) return;
    const id = setInterval(() => {
      setMainIdx((prev) => (prev + 1) % cleanImages.length);
    }, 3000);
    return () => clearInterval(id);
  }, [cleanImages, paused]);

  useEffect(() => {
    setMainIdx(0);
  }, [images]);

  if (cleanImages.length === 0) {
    return (
      <div className="relative flex-1 rounded-3xl border border-dashed border-gray-300 bg-gray-50 aspect-[3/4] flex items-center justify-center text-sm text-gray-500">
        No preview available
      </div>
    );
  }

  const currentImage = cleanImages[mainIdx];

  const handleMouseMove = (event) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = Math.min(Math.max((event.clientX - rect.left) / rect.width, 0), 1);
    const y = Math.min(Math.max((event.clientY - rect.top) / rect.height, 0), 1);
    setCursorPosition({ x, y });
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="relative flex flex-col sm:flex-row gap-4">
        <div
          ref={containerRef}
          className="relative flex-1 overflow-hidden rounded-3xl aspect-[3/4] max-h-[720px]"
          style={{ backgroundColor }}
          onMouseEnter={() => {
            setPreviewVisible(true);
            setPaused(true);
          }}
          onMouseMove={handleMouseMove}
          onMouseLeave={() => {
            setPreviewVisible(false);
            setPaused(false);
          }}
        >
          <img
            src={currentImage}
            alt={alt}
            className="w-full h-full object-contain"
            style={{
              transform: `rotate(${rotation}deg) scale(${getRotationScale(rotation, 3 / 4)})`,
              transition: 'transform 200ms ease',
            }}
          />

          {cleanImages.length > 1 && (
            <div className="absolute bottom-4 right-4 bg-black/60 text-white px-3 py-1 rounded-full text-sm">
              {mainIdx + 1} / {cleanImages.length}
            </div>
          )}

          <div
            className={`hidden lg:block absolute top-1/2 -translate-y-1/2 right-[-460px] transition-all duration-300 ${
              previewVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
          >
            <div className="w-[360px] max-w-[42vw] rounded-[2rem] overflow-hidden bg-white shadow-2xl ring-1 ring-slate-200">
              <div
                className="w-full h-[480px] bg-cover bg-center"
                style={{
                  backgroundImage: `url(${currentImage})`,
                  backgroundSize: '200%',
                  backgroundPosition: `${cursorPosition.x * 100}% ${cursorPosition.y * 100}%`
                }}
              />
            </div>
          </div>
        </div>

        <div className="flex sm:flex-col gap-3 w-full sm:w-20 overflow-x-auto sm:overflow-x-visible">
          {cleanImages.map((img, i) => (
            <button
              key={i}
              onClick={() => setMainIdx(i)}
              className={`flex-shrink-0 w-20 h-20 rounded-2xl overflow-hidden border-2 transition-all ${
                mainIdx === i ? 'border-amber-600' : 'border-gray-300'
              }`}
            >
              <img src={img} alt={`${alt} ${i + 1}`} className="w-full h-full object-cover bg-slate-100" />
            </button>
          ))}
        </div>
      </div>

      {isAdmin && (
        <div className="w-full rounded-2xl border border-amber-200 bg-amber-50 p-5">
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 className="text-sm font-bold text-slate-900">Admin Card Appearance</h2>
            <span className="text-xs text-slate-600">{rotation}°</span>
          </div>
          <label htmlFor="card-rotation" className="mb-2 block text-xs font-semibold text-slate-700">
            Rotation
          </label>
          <input
            id="card-rotation"
            type="range"
            min="0"
            max="360"
            step="1"
            value={rotation}
            onChange={(event) => onRotationChange(Number(event.target.value))}
            className="w-full accent-amber-600"
          />
          <div className="mt-3 flex flex-wrap gap-2">
            {[0, 45, 90, 135, 180, 270].map((angle) => (
              <button
                key={angle}
                type="button"
                onClick={() => onRotationChange(angle)}
                className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                  rotation === angle
                    ? 'border-amber-600 bg-amber-600 text-white'
                    : 'border-slate-300 bg-white text-slate-700 hover:border-amber-500'
                }`}
              >
                {angle}°
              </button>
            ))}
          </div>
          <label htmlFor="card-background" className="mb-2 mt-5 block text-xs font-semibold text-slate-700">
            Background color
          </label>
          <div className="flex items-center gap-3">
            <input
              id="card-background"
              type="color"
              value={backgroundColor}
              onChange={(event) => onBackgroundColorChange(event.target.value)}
              className="h-10 w-14 cursor-pointer rounded border border-slate-300 bg-white p-1"
            />
            <span className="text-sm uppercase text-slate-600">{backgroundColor}</span>
          </div>
          {appearanceError && <p role="alert" className="mt-3 text-sm text-red-700">{appearanceError}</p>}
          {appearanceMessage && <p role="status" className="mt-3 text-sm text-emerald-700">{appearanceMessage}</p>}
          <button
            type="button"
            onClick={onSaveAppearance}
            disabled={savingAppearance}
            className="mt-4 w-full rounded-xl bg-slate-900 px-4 py-3 text-sm font-bold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {savingAppearance ? 'Saving...' : 'Save Card Appearance'}
          </button>
        </div>
      )}
    </div>
  );
};

const extractCardNumber = (description = '') => {
  const match = description.match(/Card Number:\s*([^\n]+)/i);
  return match?.[1]?.trim();
};

const ProductDetails = () => {
  const { index } = useParams();
  const [searchParams] = useSearchParams();
  const productId = searchParams.get('id');
  const [product, setProduct] = useState(null);
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [cart, setCart] = useState([]);
  const [imageRotation, setImageRotation] = useState(0);
  const [imageBackgroundColor, setImageBackgroundColor] = useState('#f1f5f9');
  const [savingAppearance, setSavingAppearance] = useState(false);
  const [appearanceMessage, setAppearanceMessage] = useState('');
  const [appearanceError, setAppearanceError] = useState('');


  useEffect(() => {
    const loadProduct = async () => {
      setLoading(true);
      try {
        const authQuery = isAuthenticated() ? '?admin=true' : '';
        let fetchedProduct = null;
        let fallbackDescription = '';

        const authHeaders = isAuthenticated()
          ? { Authorization: `Bearer ${getToken()}` }
          : {};

        if (productId) {
          const res = await fetch(`${API_BASE_URL}/products/${productId}${authQuery}`, {
            headers: authHeaders,
          });
          if (res.ok) {
            const data = await res.json();
            fetchedProduct = data.data.product;
          }
        }

        if (!fetchedProduct) {
          const res = await fetch(`${API_BASE_URL}/products/category/invitation${authQuery}`, {
            headers: authHeaders,
          });
          if (res.ok) {
            const data = await res.json();
            const products = data.data.products || [];
            const idx = Number(index) || 1;
            const selected = products[idx - 1] || products[0];
            if (selected) {
              fetchedProduct = selected;
              fallbackDescription = selected.description || details[(idx - 1) % details.length] || 'Premium Jailani Cards Product.';
            }
          }
        }

        if (fetchedProduct) {
          setProduct(fetchedProduct);
          setDescription(fetchedProduct.description || fallbackDescription || 'Premium Jailani Cards Product.');
          setImageRotation(Number(fetchedProduct.imageRotation) || 0);
          setImageBackgroundColor(/^#[0-9a-fA-F]{6}$/.test(fetchedProduct.imageBackgroundColor || '')
            ? fetchedProduct.imageBackgroundColor
            : '#f1f5f9');
        }
      } catch (e) {
        console.error('Failed to load product details', e);
      } finally {
        setLoading(false);
      }
    };
    loadProduct();
  }, [index, productId]);

  const handleSaveAppearance = async () => {
    setSavingAppearance(true);
    setAppearanceMessage('');
    setAppearanceError('');
    try {
      await updateProductAppearance(product._id, {
        imageRotation,
        imageBackgroundColor,
      });
      setProduct((current) => ({
        ...current,
        imageRotation,
        imageBackgroundColor,
      }));
      setAppearanceMessage('Card appearance saved.');
    } catch (error) {
      setAppearanceError(error.message || 'Could not save card appearance.');
    } finally {
      setSavingAppearance(false);
    }
  };

  if (!product) {
    return (
      <section className="py-12">
        <div className="max-w-4xl mx-auto text-center">
          {loading ? (
            <p>Loading product details...</p>
          ) : (
            <p className="text-red-600">Product not found.</p>
          )}
        </div>
      </section>
    );
  }

  const position = Number(product.position || index || 1);
  const fallbackCode = `SFC-${1101 + position}`;
  const code = product.code || fallbackCode;

  const parsedCardNumber = extractCardNumber(description) || code;
  const cleanDescription = description.replace(/Card Number:\s*[^\n\r]+[\n\r]*/i, '').trim();
  const productPrice = product?.price ? String(product.price).trim() : '';
  const normalizedPrice = productPrice ? productPrice.replace(/[^\d.]/g, '') : '';
  const priceValue = normalizedPrice && !Number.isNaN(Number(normalizedPrice)) ? Number(normalizedPrice) : 0;
  const categoryLabel = product.category || 'Jailani Cards';
  const totalPrice = priceValue * quantity;

  const backLink = '/invitations';
  const backText = 'Back to invitations';

  const handleAddToCart = () => {
    const item = {
      id: code,
      name: product.title || `Invitation ${position}`,
      price: priceValue,
      quantity,
      image: Array.isArray(product.mediaUrls) ? product.mediaUrls[0] : '',
      type: 'invitations'
    };
    setCart((current) => [...current, item]);
    alert(`Added ${quantity} item(s) to cart!`);
    setQuantity(1);
  };
  const handleQuantityChange = (e) => {
    const val = Math.max(1, Math.min(999, Number(e.target.value) || 1));
    setQuantity(val);
  };

  return (
    <section className="py-12 bg-gradient-to-b from-white to-gray-50">
      <div className="max-w-6xl mx-auto px-4">
        <Link to={backLink} className="text-gray-600 hover:text-gray-700 underline mb-8 block text-sm font-semibold">
          &larr; {backText}
        </Link>

        <div className="bg-white p-10 rounded-3xl shadow-xl">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Left: Image Gallery */}
            <div>
              <ImageGallery
                images={Array.isArray(product.mediaUrls) ? product.mediaUrls : []}
                alt={`Invitation ${product.index}`}
                rotation={imageRotation}
                backgroundColor={imageBackgroundColor}
                isAdmin={isAuthenticated()}
                onRotationChange={(value) => {
                  setImageRotation(value);
                  setAppearanceMessage('');
                  setAppearanceError('');
                }}
                onBackgroundColorChange={(value) => {
                  setImageBackgroundColor(value);
                  setAppearanceMessage('');
                  setAppearanceError('');
                }}
                onSaveAppearance={handleSaveAppearance}
                savingAppearance={savingAppearance}
                appearanceMessage={appearanceMessage}
                appearanceError={appearanceError}
              />
            </div>

            {/* Right: Details */}
            <div className="flex flex-col">
              <h1 className="display-serif text-3xl font-bold mb-2">
                {product.title || `Invitation ${product.index}`}
              </h1>
              <p className="text-sm text-gray-500 mb-2">Product Code: {code}</p>
              <p className="inline-block bg-gray-50 text-gray-700 px-3 py-1 rounded-full text-xs font-semibold mb-6 w-fit">
                {categoryLabel}
              </p>

              <div className="space-y-4 mb-8">
                <div className="text-gray-700 leading-relaxed whitespace-pre-line">
                  {formatDescription(cleanDescription || description)}
                </div>
                <div className="grid gap-2 text-sm text-gray-600">
                  <p>
                    <span className="font-semibold text-gray-900">Card Number:</span>{' '}
                    {parsedCardNumber}
                  </p>
                  {isAuthenticated() && product?.adminNote && (
                    <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
                      <h2 className="text-sm font-semibold text-slate-900 mb-2">Admin Notes</h2>
                      <p className="text-sm text-slate-700 whitespace-pre-line">{product.adminNote}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Social Sharing */}
              <div className="hidden border-t border-gray-200 pt-6">
                <p className="text-sm text-gray-600 mb-4 font-semibold">Follow Us:</p>
                <div className="flex gap-4">
                  
                  
                  {/*  */}
                </div>
              </div>

              {/* WhatsApp Contact CTA */}
              
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProductDetails;
