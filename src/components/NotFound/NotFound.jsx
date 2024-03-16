import Image from "next/image";
import Link from "next/link";
import Button from "../Shared/Button/Button";
import "./NotFound.css";

const NotFound = () => {
  return (
    <section className="home">
      <div className="image">
        <Image
          src="/assets/Scarecrow.webp"
          alt="Scarecrow.png"
          width={500}
          height={500}
          priority={true}
        />
      </div>
      <div className="content">
        <h1>I have bad news for you</h1>
        <p>
          The page you are looking for might be removed or is temporarily
          unavailable
        </p>
        <Link href={"/"} className="btn">
          <Button text={"Back Home"} />
          {/* Back Homepage */}
        </Link>
      </div>
    </section>
  );
};

export default NotFound;
