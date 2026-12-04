
{/* =====================================================
    YOU MAY ALSO LIKE
===================================================== */}

{similarLoading && (
  <section className="mt-12 sm:mt-16">
    <h2 className="mb-6 text-2xl font-extrabold text-gray-900">
      You may also like
    </h2>

    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          className="h-[370px] animate-pulse rounded-2xl border bg-gray-100"
        />
      ))}
    </div>
  </section>
)}

{!similarLoading && similarProducts.length > 0 && (
  <section
    className="mt-12 sm:mt-16"
    aria-labelledby="pdx-similar-title"
  >
    {/* Heading */}
    <div className="mb-6 flex items-end justify-between gap-3 sm:mb-8">
      <div>
        <span className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-600">
          Handpicked for you
        </span>

        <h2
          id="pdx-similar-title"
          className="mt-1 text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl"
        >
          You may also like
        </h2>

        <p className="mt-2 max-w-lg text-sm text-gray-500">
          Discover more products selected based on your current product.
        </p>

        <div className="mt-3 h-1 w-16 rounded-full bg-gradient-to-r from-indigo-600 to-amber-500" />
      </div>

      <button
        type="button"
        onClick={() => navigate("/")}
        className="shrink-0 text-xs font-semibold text-indigo-600 hover:text-indigo-800 hover:underline sm:text-sm"
      >
        View all products →
      </button>
    </div>

    <CoverflowCarousel
      slides={similarProducts.map((p) => {
        const base = getUnitBasePrice(p);
        const disc = getDiscountOf(p);

        const finalPrice =
          disc > 0 && disc < 100
            ? Math.round(base * (1 - disc / 100) * 100) / 100
            : base;

        const hasOffer = disc > 0 && finalPrice < base;

        const stock = Math.max(0, Number(p.stock) || 0);

        const tagline = [
          p.brand,
          p.material,
        ]
          .filter(Boolean)
          .join(" · ");

        const offerText = hasOffer
          ? p.discountNote
            ? `${disc}% OFF · ${p.discountNote}`
            : `${disc}% OFF`
          : stock > 0
            ? `${stock} units available`
            : "Currently unavailable";

        return {
          id: String(p._id || p.id),
          product: p,
          imageUrl: getProductImages(p)[0],
          name: p.name || "Product",
          tagline,
          category: p.category || "",
          price: finalPrice,
          originalPrice: hasOffer ? base : undefined,
          offerText,
          stock,
        };
      })}

      renderSlide={(slide) => (
        <ProductCardSugg
          imageUrl={slide.imageUrl}
          name={slide.name}
          tagline={slide.tagline}
          category={slide.category}
          price={slide.price}
          originalPrice={slide.originalPrice}
          offerText={slide.offerText}
          stock={slide.stock}
          className="h-full w-full"

          {/* View Details */}
          onViewDetails={() => {
            openSimilarProduct(slide.product);
          }}

          {/* Add to Cart */}
          onAddToCart={() => {
            const p = slide.product;
            const productId = String(p._id || p.id || "");

            const backendStock = Math.max(
              0,
              Number(p.stock) || 0
            );

            if (backendStock <= 0) {
              toast.error("This product is currently out of stock");
              return;
            }

            // Check existing cart quantity for this product
            const existingQuantity = (cart || [])
              .filter(
                (item) =>
                  String(item._id || item.id) === productId
              )
              .reduce(
                (sum, item) => sum + (Number(item.quantity) || 0),
                0
              );

            if (existingQuantity + 1 > backendStock) {
              toast.error(
                `Only ${Math.max(0, backendStock - existingQuantity)} more units available`
              );
              return;
            }

            // Select the first applicable pricing tier
            const pricingRows = Array.isArray(p.pricing)
              ? [...p.pricing].sort(
                  (a, b) =>
                    (Number(a.quantity || a.minQty) || 1) -
                    (Number(b.quantity || b.minQty) || 1)
                )
              : [];

            const unitTier =
              pricingRows.find(
                (tier) => Number(tier.quantity) === 1
              ) || pricingRows[0];

            const originalUnitPrice =
              Number(unitTier?.price) ||
              Number(p.price) ||
              Number(slide.price) ||
              0;

            const discountPercent =
              Number(p.discountPercent || p.offer) || 0;

            const unitPrice =
              discountPercent > 0 && discountPercent < 100
                ? Math.round(
                    originalUnitPrice *
                      (1 - discountPercent / 100) *
                      100
                  ) / 100
                : originalUnitPrice;

            const gstPercent = Number(p.gst) || 0;
            const gstAmount = (unitPrice * gstPercent) / 100;

            const transportCharge =
              Number(unitTier?.transportCharge) || 0;

            const grandTotal =
              unitPrice + gstAmount + transportCharge;

            // Same item structure used by the product details cart
            addToCart({
              ...p,
              stock: backendStock,
              quantity: 1,
              price: unitPrice,
              originalPrice: originalUnitPrice,
              discountPercent,
              transportCharge,
              gstPercent,
              gstAmount,
              grandTotal,
              selectedOption: {
                quantity: 1,
                price: unitPrice,
                transportCharge,
                label: "1 unit",
              },
            });

            toast.success(`${p.name} added to cart`);
          }}
        />
      )}

      getSlideKey={(slide) => slide.id}

      cardWidth="clamp(230px, 27vw, 300px)"
      cardHeight="420px"

      rotate={38}
      depth={0.48}
      perspective={3.2}
      falloff={0.62}
      fade={0.13}
      gap={0.08}

      loop={true}
      showNavigation={true}
      showPagination={true}

      label="You may also like products"
      className="w-full"
      cardClassName="rounded-2xl"
    />
  </section>
)}
