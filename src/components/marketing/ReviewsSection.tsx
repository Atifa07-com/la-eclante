import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Star } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { getCustomerTokens } from "@/lib/customerAuth";

const REVIEW_FORM_URL = "https://forms.gle/aNnRLYBYYGexBTxa7";

const reviews = [
  { name: "Ayesha K.", city: "Lahore", product: "Advanced Acne Serum", rating: 5, text: "Main kaafi time se apki Instagram posts dekh rahi thi. Brand naya tha isliye thora soch rahi thi order karne se pehle 😂 Lekin serum try kiya aur honestly acha experience raha. Texture bhi light hai aur chipchipa nahi hota. Abhi use kar rahi hun, hopefully aur ache results milenge. Keep it up!" },
  { name: "Mahnoor S.", city: "Islamabad", product: "Korean Glass Skin Moisturizer", rating: 5, text: "Yar iska texture bohat acha hai! Skin pe lagate hi absorb ho jata hai aur face fresh sa lagta hai. Meri skin oily hai toh mujhe heavy moisturizers bilkul pasand nahi, ye bohat lightweight h. Definitely worth trying!" },
  { name: "Hamza R.", city: "Rawalpindi", product: "Facewash", rating: 5, text: "Facewash kaafi acha hai, face properly clean ho jata hai aur wash karne ke baad skin dry feel nahi hoti. Packaging bhi achi thi. Good job guys, keep growing!" },
  { name: "Fatima A.", city: "Karachi", product: "Anti Acne Serum", rating: 4, text: "Mujhe kaafi time se acne ka issue hai aur honestly bohat products try kar chuki hun. Laeclante ka page Instagram pe dekha tha, products interesting lage toh order kar liya. Serum ki consistency achi hai, easily absorb ho jata hai aur skin pe heavy bhi nahi lagta. Abhi use continue kar rahi hun. Hopefully acha result milega!" },
  { name: "Zainab M.", city: "Faisalabad", product: "Retinal Serum", rating: 5, text: "Retinal use karna chahti thi kaafi time se but thora dar lagta tha. Abhi week mein 2 dafa use kar rahi hun. Abhi tk to acha hi feel ho rha h skin pr. Product ki packaging achi hai aur application bhi kafi professional lagi ❤️" },
  { name: "M. Ali Ahmed", city: "Jhelum", product: "Face wash", rating: 5, text: "Garmi m bohat achi feeling ati thi chehry par, Thanda Thanda. Mgr ab sardi aa gyi hai 🤭." },
];

const getLoopWidth = (track: HTMLDivElement) => {
  const firstCard = track.firstElementChild;
  const firstDuplicate = track.children.item(reviews.length);
  if (!(firstCard instanceof HTMLElement) || !(firstDuplicate instanceof HTMLElement)) return 0;
  return firstDuplicate.getBoundingClientRect().left - firstCard.getBoundingClientRect().left;
};

const ReviewsSection = () => {
  const navigate = useNavigate();
  const trackRef = useRef<HTMLDivElement>(null);
  const autoplayPausedUntil = useRef(0);
  const isPointerDown = useRef(false);
  const [activeReview, setActiveReview] = useState(0);
  const [reviewsPerPage, setReviewsPerPage] = useState(3);
  const [expandedReviews, setExpandedReviews] = useState<Set<number>>(() => new Set());

  useEffect(() => {
    const track = trackRef.current;
    const firstCard = track?.firstElementChild;
    if (!track || !(firstCard instanceof HTMLElement)) return;

    const updatePageSize = () => {
      const gap = Number.parseFloat(window.getComputedStyle(track).columnGap) || 0;
      setReviewsPerPage(Math.max(1, Math.round((track.clientWidth + gap) / (firstCard.offsetWidth + gap))));
    };

    updatePageSize();
    const observer = new ResizeObserver(updatePageSize);
    observer.observe(track);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let animationFrame = 0;
    let previousTime = 0;
    const speed = 15;

    const animate = (time: number) => {
      const track = trackRef.current;
      if (track) {
        if (!previousTime) previousTime = time;
        const elapsed = time - previousTime;
        previousTime = time;

        if (!document.hidden && !isPointerDown.current && Date.now() >= autoplayPausedUntil.current) {
          track.scrollLeft += (elapsed * speed) / 1000;
          const loopWidth = getLoopWidth(track);
          if (loopWidth > 0 && track.scrollLeft >= loopWidth) track.scrollLeft -= loopWidth;
        }
      }

      animationFrame = window.requestAnimationFrame(animate);
    };

    animationFrame = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(animationFrame);
  }, []);

  const pauseAutoplay = () => {
    autoplayPausedUntil.current = Date.now() + 3000;
  };

  const beginManualScroll = () => {
    isPointerDown.current = true;
  };

  const endManualScroll = () => {
    isPointerDown.current = false;
    pauseAutoplay();
  };

  const writeReview = () => {
    if (getCustomerTokens()) {
      window.open(REVIEW_FORM_URL, "_blank", "noopener,noreferrer");
      return;
    }

    toast("Sign in to write a review");
    navigate("/auth");
  };

  const updateActiveReview = () => {
    const track = trackRef.current;
    if (!track) return;

    const firstCard = track.firstElementChild;
    if (!(firstCard instanceof HTMLElement)) return;
    const gap = Number.parseFloat(window.getComputedStyle(track).columnGap) || 0;
    const cardStep = firstCard.offsetWidth + gap;
    const loopWidth = getLoopWidth(track);
    if (!cardStep || !loopWidth) return;

    const reviewIndex = Math.floor((track.scrollLeft % loopWidth) / cardStep) % reviews.length;
    setActiveReview(reviewIndex);
  };

  const showReview = (index: number) => {
    const track = trackRef.current;
    const card = track?.children.item(index);
    if (!track || !(card instanceof HTMLElement)) return;

    track.scrollTo({
      left: track.scrollLeft + card.getBoundingClientRect().left - track.getBoundingClientRect().left,
      behavior: "smooth",
    });
  };

  return (
    <section className="section-blush section-space" aria-labelledby="reviews-heading">
      <div className="container-wide">
        <div className="mb-8 flex flex-col gap-5 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">Kind words, real routines</p>
            <h2 id="reviews-heading" className="font-serif text-h2 mt-3">
              What Eclantians Are Saying
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">4.8 rating from real customers</p>
          </div>
          <Button type="button" variant="secondary" size="sm" className="self-end uppercase tracking-[0.12em] text-[10px] sm:self-auto sm:text-[11px]" onClick={writeReview}>
            Write a Review
          </Button>
        </div>

        <div
          ref={trackRef}
          onScroll={updateActiveReview}
          onPointerDown={beginManualScroll}
          onPointerUp={endManualScroll}
          onPointerCancel={endManualScroll}
          onWheel={pauseAutoplay}
          onKeyDown={pauseAutoplay}
          className="flex gap-3 overflow-x-auto overscroll-x-contain pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="region"
          aria-label="Customer reviews"
          tabIndex={0}
        >
          {[...reviews, ...reviews].map((review, index) => {
            const reviewIndex = index % reviews.length;
            const isDuplicate = index >= reviews.length;
            const isExpanded = expandedReviews.has(reviewIndex);

            return (
              <article
                key={`${review.name}-${index}`}
                aria-hidden={isDuplicate || undefined}
                className="flex min-h-[300px] w-[calc((100%_-_1.5rem)/3)] shrink-0 flex-col rounded-md border border-border bg-card p-2.5 shadow-soft sm:min-h-[320px] sm:p-4"
              >
                <div className="flex gap-0.5" aria-label={`${review.rating} out of 5 stars`}>
                  {Array.from({ length: 5 }, (_, starIndex) => (
                    <Star
                      key={starIndex}
                      size={12}
                      strokeWidth={1.25}
                      className={starIndex < review.rating ? "fill-accent-gold text-accent-gold" : "text-border"}
                      aria-hidden="true"
                    />
                  ))}
                </div>
                <p className="eyebrow mt-3 text-[8px] leading-snug sm:mt-4 sm:text-[10px]">{review.product}</p>
                <blockquote className="mt-2 flex-1 text-[10px] leading-relaxed text-foreground/80 sm:mt-3 sm:text-xs">
                  <span className={isExpanded ? "" : "[display:-webkit-box] [-webkit-box-orient:vertical] [-webkit-line-clamp:5] overflow-hidden"}>
                    “{review.text}”
                  </span>
                  {review.text.length > 120 && (
                    <button
                      type="button"
                      tabIndex={isDuplicate ? -1 : undefined}
                      aria-expanded={isExpanded}
                      onClick={() => setExpandedReviews((current) => {
                        const next = new Set(current);
                        if (next.has(reviewIndex)) next.delete(reviewIndex);
                        else next.add(reviewIndex);
                        return next;
                      })}
                      className="mt-1 block font-semibold text-foreground hover:underline"
                    >
                      {isExpanded ? "See less" : "... See more"}
                    </button>
                  )}
                </blockquote>
                <footer className="mt-4 border-t border-border pt-3 sm:mt-5 sm:pt-4">
                  <p className="max-w-none break-words text-[10px] font-medium text-foreground sm:text-sm">{review.name}</p>
                  <p className="mt-1 max-w-none text-[9px] text-muted-foreground sm:text-xs">{review.city}</p>
                </footer>
              </article>
            );
          })}
        </div>

        <nav className="mt-5 flex justify-center gap-2" aria-label="Choose a review" onClick={pauseAutoplay}>
          {Array.from({ length: Math.ceil(reviews.length / reviewsPerPage) }, (_, page) => {
            const firstReview = page * reviewsPerPage;
            const lastReview = Math.min(firstReview + reviewsPerPage, reviews.length);
            const isActivePage = Math.floor(activeReview / reviewsPerPage) === page;

            return (
              <button
                key={page}
                type="button"
                aria-label={`Show reviews ${firstReview + 1} to ${lastReview}`}
                aria-current={isActivePage ? "true" : undefined}
                onClick={() => showReview(firstReview)}
                className={`h-2 rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${isActivePage ? "w-6 bg-accent-gold" : "w-2 bg-foreground/25 hover:bg-foreground/50"}`}
              />
            );
          })}
        </nav>
      </div>
    </section>
  );
};

export default ReviewsSection;