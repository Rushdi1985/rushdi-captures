import Link from "next/link";
import "./Footer.css";
const Footer = () => {
  return (
    <footer>
      {" "}
      <div className="bg_footer_sm">
        <div className="container">
          <small>
            © {new Date().getFullYear()} Designed and Developed By{" "}
            <Link
              href="https://www.canopus-lab.com/"
              target="_blank"
              aria-label="Canopus Lab"
              className="company-link company-name"
            >
              {/* <div className="company-name"> */}
              <span className="text_blue_light_gradient">Canopus</span>{" "}
              <span className="text-red-gradient">Lab</span>
              {/* </div> */}
            </Link>
          </small>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
