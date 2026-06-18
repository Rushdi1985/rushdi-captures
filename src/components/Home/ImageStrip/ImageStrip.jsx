import { getGalleries } from "@/service/storiesData";
import Image from "next/image";
import Link from "next/link";
import "./ImageStrip.css";

const ImageStrip = async () => {
  const res = await getGalleries(null, 1, 5);
  const galleries = Array.isArray(res?.data) ? res.data.slice(0, 5) : [];

  if (galleries.length === 0) {
    return (
      <section className="strip__section">
        {Array.from({ length: 5 }).map((_, index) => (
          <div key={index} className="strip__item strip__item--empty" />
        ))}
      </section>
    );
  }

  return (
    <section className="strip__section">
      {galleries.map((item) => (
        <Link
          key={item?._id}
          href={item?._id ? `/galleries/${item._id}` : "/galleries"}
          className="strip__item"
        >
          {item?.image ? (
            <Image
              src={item.image}
              alt={item?.title || ""}
              fill
              sizes="(max-width: 768px) 50vw, 22vw"
              className="strip__image"
              style={{ objectFit: "cover" }}
            />
          ) : (
            <span className="strip__placeholder" />
          )}
          {item?.title && <span className="strip__label">{item.title}</span>}
        </Link>
      ))}
    </section>
  );
};

export default ImageStrip;
