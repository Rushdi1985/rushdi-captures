import { garamond } from "@/constants/fonts";
import Link from "next/link";
import Button from "../Button/Button";
import "./HeroText.css";

const HeroText = ({ h4, h1, btn, href = "/#gallery" }) => {
  return (
    <div className="hero__text">
      <h4>{h4}</h4>
      <h1 className={garamond.className}>{h1}</h1>
      {btn && (
        <Link href={href}>
          <Button text={btn} />
        </Link>
      )}
    </div>
  );
};

export default HeroText;
