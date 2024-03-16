import { garamond } from "@/constants/fonts";
import { limitText } from "@/libs/limitText";
import "./Title.css";

const Title = ({
  text,
  ish1 = false,
  styles,
  children,
  className,
  limitTextFn,
}) => {
  const renderText = limitTextFn ? limitTextFn : (text) => text;

  return ish1 ? (
    <h1
      style={styles}
      className={` ${garamond.className} title ${className ? className : ""} `}
    >
      {renderText(text || children)}
    </h1>
  ) : (
    <h2
      style={styles}
      className={`${garamond.className} title ${className ? className : ""}`}
    >
      {renderText(text || children)}
    </h2>
  );
};

export default Title;
