import { AiOutlineInstagram } from "react-icons/ai";
import { FaFacebookF } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import ToolTip from "../ToolTip/ToolTip";

const Social = () => {
  return (
    <>
      <div className="icons">
        <ToolTip
          icons={<FaFacebookF size={20} />}
          text={"Facebook"}
          href={"https://www.facebook.com/me"}
        />
        <ToolTip
          icons={<FaXTwitter size={20} />}
          text={"Twitter"}
          href={"https://twitter.com"}
        />
        <ToolTip
          icons={<AiOutlineInstagram size={20} />}
          text={"Instagram"}
          href={"https://www.instagram.com"}
        />
      </div>
      <hr />
      <div className="address__container">
        <div>
          <h5>LOCATION</h5>
          <address>
            <p>Ottawa, ON</p>
          </address>
        </div>
        <div>
          <h5>Phone</h5>
          <address>
            <p>
              <a href="tel:+16132201165"> +1 613 220 1165 </a>
            </p>
          </address>
        </div>
        <div>
          <h5>EMAIL</h5>
          <address>
            <p>
              <a href="mailto:rushdiashique14@gmail.com">
                rushdiashique14@gmail.com
              </a>
            </p>
          </address>
        </div>
      </div>
    </>
  );
};

export default Social;
