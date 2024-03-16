import "./Container.css";

const Container = ({ children, styles, className, innerClassName }) => {
  return (
    <section
      style={{ ...styles }}
      className={`section__container ${className ? className : ""}`}
    >
      <div
        className={`inner__container ${innerClassName ? innerClassName : ""}`}
      >
        {children}
      </div>
    </section>
  );
};

export default Container;
