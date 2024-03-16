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
            <p>Dhaka, Bangladesh</p>
          </address>
        </div>
        <div>
          <h5>Phone</h5>
          <address>
            <p>
              {/* <tel>+88 01713-2799557</tel> */}
              <a href="tel:+88017132799557"> +88017132799557 </a>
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
