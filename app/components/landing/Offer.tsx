import { IMG } from "@/app/lib/data";

const bullets = [
  "Up to 10 hours of coverage on your day",
  "5–10 minute cinematic highlight film",
  "Documentary edit of your day",
  "Full ceremony and speeches delivered",
  "Drone coverage where permitted",
  "Free travel within 50km of Brisbane CBD",
  "Private online gallery — unlimited downloads",
  "Delivered in 6–12 weeks",
];

export default function Offer() {
  return (
    <section className="offer">
      <div className="wrap">
        <div className="offer-media">
          <div
            className="offer-img"
            style={{
              backgroundImage: `url(${IMG.extra2})`,
              backgroundPosition: "70% center",
            }}
          />
          <div className="offer-badge">
            <span>Most loved</span>
            <strong>The Feature</strong>
          </div>
        </div>

        <div className="offer-body">
          <div className="label">The Honeymoon Sale</div>
          <h2>
            Save <em>$1,000</em> on the
            <br />
            Feature collection.
          </h2>
          <p className="lead">
            Enquire during the Honeymoon Sale and lock in our most popular
            collection, now with a documentary edit, for{" "}
            <strong>$3,499</strong> (normally $4,499). Only a handful of 2026
            dates remain — 2027 is filling fast.
          </p>

          <ul className="offer-list">
            {bullets.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>

          <div className="offer-price">
            <div className="was">
              <span>Normally</span>
              <s>$4,499</s>
            </div>
            <div className="now">
              <span>Honeymoon Sale</span>
              <strong>$3,499 AUD</strong>
            </div>
          </div>

          <a href="#enquire" className="offer-cta">
            Claim this offer <span className="arrow">↗</span>
          </a>
          <div className="offer-fine">
            No deposit required to check your date. Offer ends when spots fill.
          </div>
        </div>
      </div>
    </section>
  );
}
