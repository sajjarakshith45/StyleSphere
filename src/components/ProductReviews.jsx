import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { readStorage, writeStorage } from "../utils/storage";

const KEY = "stylesphere-reviews";

const Stars = ({ value }) => (
  <span className="ss-stars" aria-label={`${value} out of 5 stars`}>
    {[1, 2, 3, 4, 5].map((n) => (
      <i key={n} className={`bi ${n <= Math.round(value) ? "bi-star-fill" : "bi-star"}`} aria-hidden="true" />
    ))}
  </span>
);

const ProductReviews = ({ productId }) => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const id = String(productId);

  const [all, setAll] = useState(() => {
    const saved = readStorage(KEY, {});
    return saved && typeof saved === "object" && !Array.isArray(saved) ? saved : {};
  });
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [sort, setSort] = useState("newest");

  const reviews = useMemo(() => {
    const list = Array.isArray(all[id]) ? [...all[id]] : [];
    if (sort === "highest") return list.sort((a, b) => b.rating - a.rating);
    if (sort === "lowest") return list.sort((a, b) => a.rating - b.rating);
    if (sort === "helpful") return list.sort((a, b) => (b.helpful?.length || 0) - (a.helpful?.length || 0));
    return list.sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [all, id, sort]);

  const average = reviews.length
    ? reviews.reduce((sum, item) => sum + item.rating, 0) / reviews.length
    : 0;

  const distribution = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((item) => item.rating === star).length,
  }));

  const alreadyReviewed = user && reviews.some((item) => item.userId === user.id);

  const save = (next) => {
    setAll(next);
    writeStorage(KEY, next);
  };

  const submit = (event) => {
    event.preventDefault();
    if (!rating) return setError("Please choose a star rating.");
    if (text.trim().length < 10) return setError("Please write at least 10 characters in your review.");

    const review = {
      id: crypto.randomUUID(),
      userId: user.id,
      name: user.name,
      rating,
      title: title.trim(),
      text: text.trim(),
      date: new Date().toISOString(),
      helpful: [],
    };

    save({ ...all, [id]: [review, ...(all[id] || [])] });
    setRating(0);
    setTitle("");
    setText("");
    setError("");
    showToast("Thank you! Your review has been posted.");
  };

  const remove = (reviewId) => {
    save({ ...all, [id]: (all[id] || []).filter((item) => item.id !== reviewId) });
    showToast("Your review was deleted.", "info");
  };

  const toggleHelpful = (reviewId) => {
    if (!user) return showToast("Please log in to mark reviews as helpful.", "info");
    save({
      ...all,
      [id]: (all[id] || []).map((item) => {
        if (item.id !== reviewId) return item;
        const votes = item.helpful || [];
        return {
          ...item,
          helpful: votes.includes(user.id) ? votes.filter((v) => v !== user.id) : [...votes, user.id],
        };
      }),
    });
  };

  return (
    <section className="ss-reviews" id="reviews" aria-labelledby="ss-reviews-title">
      <div className="ss-reviews-head">
        <div>
          <p>CUSTOMER VOICES</p>
          <h2 id="ss-reviews-title">Ratings &amp; Reviews</h2>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-4">
          <div className="ss-reviews-summary">
            {reviews.length === 0 ? (
              <p className="ss-reviews-muted">No reviews yet. Be the first to share your experience.</p>
            ) : (
              <>
                <div className="ss-reviews-average">
                  <strong>{average.toFixed(1)}</strong>
                  <div>
                    <Stars value={average} />
                    <span>{reviews.length} {reviews.length === 1 ? "review" : "reviews"}</span>
                  </div>
                </div>

                {distribution.map(({ star, count }) => (
                  <div className="ss-reviews-bar" key={star}>
                    <span>{star} <i className="bi bi-star-fill" aria-hidden="true" /></span>
                    <div><i style={{ width: `${(count / reviews.length) * 100}%` }} /></div>
                    <span>{count}</span>
                  </div>
                ))}
              </>
            )}
          </div>

          <div className="ss-review-form-card">
            <h3>Write a review</h3>

            {!user ? (
              <p className="ss-reviews-muted">
                <Link to="/login">Log in</Link> to share your thoughts on this product.
              </p>
            ) : alreadyReviewed ? (
              <p className="ss-reviews-muted">You've already reviewed this product. Thank you!</p>
            ) : (
              <form onSubmit={submit} noValidate>
                <div className="ss-star-picker" role="radiogroup" aria-label="Your rating" onMouseLeave={() => setHover(0)}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      type="button"
                      key={n}
                      role="radio"
                      aria-checked={rating === n}
                      aria-label={`${n} star${n > 1 ? "s" : ""}`}
                      onMouseEnter={() => setHover(n)}
                      onClick={() => {
                        setRating(n);
                        setError("");
                      }}
                    >
                      <i className={`bi ${n <= (hover || rating) ? "bi-star-fill" : "bi-star"}`} aria-hidden="true" />
                    </button>
                  ))}
                </div>

                <input
                  type="text"
                  maxLength={80}
                  placeholder="Review title (optional)"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
                <textarea
                  rows={4}
                  maxLength={600}
                  placeholder="What did you like or dislike? How was the fit?"
                  value={text}
                  onChange={(e) => {
                    setText(e.target.value);
                    setError("");
                  }}
                />
                <small className="ss-reviews-muted">{text.length}/600</small>
                {error && <p className="ss-form-error">{error}</p>}
                <button type="submit" className="ss-btn-primary">Post review</button>
              </form>
            )}
          </div>
        </div>

        <div className="col-lg-8">
          {reviews.length > 1 && (
            <div className="ss-reviews-sort">
              <label htmlFor="ss-review-sort">Sort by</label>
              <select id="ss-review-sort" value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="newest">Newest</option>
                <option value="helpful">Most helpful</option>
                <option value="highest">Highest rating</option>
                <option value="lowest">Lowest rating</option>
              </select>
            </div>
          )}

          <div className="ss-review-list">
            {reviews.map((review) => {
              const votes = review.helpful?.length || 0;
              const voted = user && review.helpful?.includes(user.id);
              return (
                <article className="ss-review" key={review.id}>
                  <div className="ss-review-top">
                    <div className="ss-review-avatar" aria-hidden="true">
                      {review.name?.[0]?.toUpperCase() || "S"}
                    </div>
                    <div>
                      <strong>{review.name}</strong>
                      <span>
                        <i className="bi bi-patch-check-fill" aria-hidden="true" /> Verified member ·{" "}
                        {new Date(review.date).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                  </div>

                  <Stars value={review.rating} />
                  {review.title && <h4>{review.title}</h4>}
                  <p>{review.text}</p>

                  <div className="ss-review-actions">
                    <button type="button" className={voted ? "voted" : ""} onClick={() => toggleHelpful(review.id)}>
                      <i className={`bi ${voted ? "bi-hand-thumbs-up-fill" : "bi-hand-thumbs-up"}`} aria-hidden="true" />
                      Helpful {votes > 0 && `(${votes})`}
                    </button>
                    {user?.id === review.userId && (
                      <button type="button" className="danger" onClick={() => remove(review.id)}>
                        <i className="bi bi-trash3" aria-hidden="true" /> Delete
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProductReviews;
