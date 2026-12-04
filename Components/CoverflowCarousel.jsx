
import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function CoverflowCarousel({
  slides = [],
  renderSlide,
  getSlideKey = (slide, index) => slide?.id ?? index,
  rotate = 44,
  depth = 0.6,
  perspective = 3,
  falloff = 0.56,
  fade = 0.1,
  cardWidth = "clamp(210px, 27vw, 300px)",
  cardHeight = "390px",
  gap = 0.05,
  loop = true,
  showPagination = false,
  showNavigation = false,
  label = "Cover carousel",
  className = "",
  cardClassName = "",
}) {
  const count = slides.length;

  const frameRef = useRef(null);
  const cardRefs = useRef([]);
  const posRef = useRef(0);
  const targetRef = useRef(0);
  const widthRef = useRef(0);
  const rafRef = useRef(null);
  const dragRef = useRef(null);

  const [selected, setSelected] = useState(0);

  const indexAt = useCallback(
    (pos) => {
      if (!count) return 0;
      return ((Math.round(pos) % count) + count) % count;
    },
    [count]
  );

  const clamp = useCallback(
    (pos) => {
      if (loop || !count) return pos;
      return Math.max(0, Math.min(count - 1, pos));
    },
    [count, loop]
  );

  const paint = useCallback(() => {
    const width = widthRef.current;

    if (!width || !count) return;

    const pitch = width * (1 + gap);
    const pos = posRef.current;

    cardRefs.current.forEach((card, index) => {
      if (!card) return;

      let offset = index - pos;

      if (loop) {
        offset = ((offset % count) + count) % count;

        if (offset > count / 2) {
          offset -= count;
        }
      }

      const distance = Math.abs(offset);
      const ramp = Math.pow(distance, falloff);

      const tilt =
        Math.min(rotate * ramp, 82) * Math.sign(offset);

      card.style.transform =
        `translateX(calc(-50% + ${offset * pitch}px)) ` +
        `translateZ(${-depth * width * ramp}px) ` +
        `rotateY(${-tilt}deg)`;

      const edge = loop
        ? Math.min(1, Math.max(0, count / 2 - distance))
        : 1;

      card.style.opacity = String(
        Math.max(0, 1 - fade * distance) * edge
      );

      card.style.zIndex = String(
        100 - Math.round(distance)
      );

      card.style.pointerEvents = "auto";
    });
  }, [count, depth, fade, falloff, gap, loop, rotate]);

  const settle = useCallback(
    (target) => {
      if (!count) return;

      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }

      target = clamp(target);
      targetRef.current = target;

      setSelected(indexAt(target));

      const step = () => {
        const remaining = target - posRef.current;

        if (Math.abs(remaining) < 0.0004) {
          posRef.current = target;
          paint();
          rafRef.current = null;
          return;
        }

        posRef.current += remaining * 0.16;

        paint();

        rafRef.current = requestAnimationFrame(step);
      };

      rafRef.current = requestAnimationFrame(step);
    },
    [count, clamp, indexAt, paint]
  );

  const nudge = useCallback(
    (by) => {
      settle(
        clamp(Math.round(targetRef.current) + by)
      );
    },
    [clamp, settle]
  );

  const goTo = useCallback(
    (index) => {
      if (!count) return;

      let target = index;

      if (loop) {
        target =
          index +
          Math.round(
            (targetRef.current - index) / count
          ) *
            count;
      }

      settle(clamp(target));
    },
    [clamp, count, loop, settle]
  );

  const onPointerDown = (event) => {
    if (!count || event.button > 0) return;

    // Do not start carousel dragging from interactive controls.
    // Pointer capture on the frame can otherwise steal the button's click.
    if (
      event.target instanceof Element &&
      event.target.closest(
        "button, a, input, textarea, select, option, label, [role='button']"
      )
    ) {
      return;
    }

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    event.currentTarget.setPointerCapture(event.pointerId);

    targetRef.current = posRef.current;

    dragRef.current = {
      id: event.pointerId,
      x: event.clientX,
      pos: posRef.current,
      v: 0,
      t: performance.now(),
    };
  };

  const onPointerMove = (event) => {
    const drag = dragRef.current;

    if (!drag || drag.id !== event.pointerId) return;

    const pitch = widthRef.current * (1 + gap);

    if (!pitch) return;

    const now = performance.now();
    const previous = posRef.current;

    posRef.current = clamp(
      drag.pos - (event.clientX - drag.x) / pitch
    );

    drag.v =
      ((posRef.current - previous) /
        Math.max(now - drag.t, 1)) *
      1000;

    drag.t = now;

    const nextIndex = indexAt(posRef.current);

    setSelected(nextIndex);

    paint();
  };

  const endDrag = (event) => {
    const drag = dragRef.current;

    if (!drag || drag.id !== event.pointerId) return;

    dragRef.current = null;

    const carried = Math.max(
      -2,
      Math.min(2, drag.v * 0.18)
    );

    settle(
      clamp(Math.round(posRef.current + carried))
    );
  };

  useEffect(() => {
    if (!count) return undefined;

    const frame = frameRef.current;

    if (!frame) return undefined;

    const measure = () => {
      const card = cardRefs.current[0];

      if (!card) return;

      widthRef.current = card.offsetWidth;

      frame.style.perspective =
        `${Math.round(widthRef.current * perspective)}px`;

      paint();
    };

    measure();

    const observer = new ResizeObserver(measure);

    observer.observe(frame);

    return () => observer.disconnect();
  }, [count, perspective, paint]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  useEffect(() => {
    cardRefs.current = cardRefs.current.slice(0, count);

    if (!count) {
      posRef.current = 0;
      targetRef.current = 0;
      setSelected(0);
      return;
    }

    posRef.current = clamp(posRef.current);
    targetRef.current = clamp(targetRef.current);

    paint();
  }, [count, slides, clamp, paint]);

  if (!count) return null;

  return (
    <div
      className={`w-full ${className}`}
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
    >
      <div className="relative">

        {/* Carousel frame */}
        <div
          ref={frameRef}
          tabIndex={0}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onLostPointerCapture={(event) => {
            if (dragRef.current?.id === event.pointerId) {
              endDrag(event);
            }
          }}
          onKeyDown={(event) => {
            if (event.key === "ArrowLeft") {
              event.preventDefault();
              nudge(-1);
            }

            if (event.key === "ArrowRight") {
              event.preventDefault();
              nudge(1);
            }
          }}
          className="
            relative
            cursor-grab
            overflow-hidden
            py-5
            outline-none
            focus-visible:ring-2
            focus-visible:ring-indigo-500
            active:cursor-grabbing
          "
          style={{
            height: `calc(${cardHeight} + 40px)`,
            touchAction: "pan-y",
          }}
        >
          <div
            className="relative mx-auto h-full select-none"
            style={{
              transformStyle: "preserve-3d",
            }}
          >
            {slides.map((slide, index) => (
              <div
                key={getSlideKey(slide, index)}
                ref={(node) => {
                  cardRefs.current[index] = node;
                }}
                role="group"
                aria-roledescription="slide"
                aria-label={`${index + 1} of ${count}`}
                className={`
                  absolute
                  left-1/2
                  top-0
                  overflow-hidden
                  bg-white
                  shadow-xl
                  will-change-transform
                  ${cardClassName}
                `}
                style={{
                  width: cardWidth,
                  height: cardHeight,
                  backfaceVisibility: "hidden",
                }}
              >
                {renderSlide ? (
                  renderSlide(slide, index)
                ) : (
                  <img
                    src={slide.src}
                    alt={slide.alt || ""}
                    draggable={false}
                    className="
                      h-full
                      w-full
                      select-none
                      object-cover
                    "
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Navigation buttons */}
        {showNavigation && count > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous slide"
              onClick={() => nudge(-1)}
              className="
                absolute left-2 top-1/2 z-[200]
                -translate-y-1/2
                rounded-full border border-gray-200
                bg-white/90 p-2 text-gray-800
                shadow-lg backdrop-blur
                transition hover:bg-white
              "
            >
              <ChevronLeft className="size-5" />
            </button>

            <button
              type="button"
              aria-label="Next slide"
              onClick={() => nudge(1)}
              className="
                absolute right-2 top-1/2 z-[200]
                -translate-y-1/2
                rounded-full border border-gray-200
                bg-white/90 p-2 text-gray-800
                shadow-lg backdrop-blur
                transition hover:bg-white
              "
            >
              <ChevronRight className="size-5" />
            </button>
          </>
        )}
      </div>

      {/* Pagination */}
      {showPagination && count > 1 && (
        <div className="mt-3 flex items-center justify-center gap-2">
          {slides.map((slide, index) => (
            <button
              key={getSlideKey(slide, index)}
              type="button"
              aria-label={`Go to slide ${index + 1}`}
              aria-current={
                index === selected ? "true" : undefined
              }
              onClick={() => goTo(index)}
              className={`
                h-2 rounded-full transition-all
                ${
                  index === selected
                    ? "w-6 bg-indigo-600 opacity-100"
                    : "w-2 bg-gray-400 opacity-40 hover:opacity-70"
                }
              `}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default CoverflowCarousel;
