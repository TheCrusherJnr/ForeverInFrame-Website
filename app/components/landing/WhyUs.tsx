import Image from "next/image";

// Small photo panels of Matthew at work. Files live in /public/images/matthew.
const PHOTOS = [
  { src: "/images/matthew/matthew-fountain.jpg", alt: "Matthew holding his camera outside a wedding venue" },
  { src: "/images/matthew/matthew-filming-veil.jpg", alt: "Matthew filming a couple's kiss from under the bride's veil" },
  { src: "/images/matthew/matthew-window.jpg", alt: "Matthew smiling by a window with his camera" },
];

export default function WhyUs() {
  return (
    <section className="why">
      <div className="wrap">
        <div className="why-head">
          <div className="label">Why couples choose me</div>
          <h2>
            It&apos;s a <em>privilege</em> that I get to be involved in such a
            special day.
          </h2>
        </div>

        <div className="why-panels">
          {PHOTOS.map((p) => (
            <figure className="why-panel" key={p.src}>
              <div className="why-panel-img">
                <Image
                  src={p.src}
                  alt={p.alt}
                  fill
                  sizes="(max-width: 760px) 140px, 280px"
                />
              </div>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
