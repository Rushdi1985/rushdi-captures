import React from "react";

import "./GalleryCardContainer.css";

const GalleryCardContainer = () => {
  return (
    <>
      <div className="gallery-section-container">
        <div className="row justify-content-center flex justify-center">
          <div
            className="col-lg col-md-6 item bg-img"
            style={{ backgroundImage: 'url("/assets/photographer-3.jpg")' }}
          >
            <h6 className="numb">01</h6>
            <h5>Architecture</h5>
            <p>
              We provide all equipment and services, etc and ensure a safe and
              secure project site.
            </p>
            <a className="custom-font more main-color" href="/about">
              Read More
            </a>
          </div>
          <div
            className="col-lg col-md-6 item bg-img"
            style={{ backgroundImage: 'url("/assets/photographer-4.jpg")' }}
          >
            <h6 className="numb">02</h6>
            <h5>Interior Design</h5>
            <p>
              We provide all equipment and services, etc and ensure a safe and
              secure project site.
            </p>
            <a
              className="custom-font more main-color"
              href="/about/about-dark/"
            >
              Read More
            </a>
          </div>
          <div
            className="col-lg col-md-6 item bg-img"
            style={{ backgroundImage: 'url("/assets/photographer-5.jpg")' }}
          >
            <h6 className="numb">03</h6>
            <h5>3D Modeling</h5>
            <p>
              We provide all equipment and services, etc and ensure a safe and
              secure project site.
            </p>
            <a
              className="custom-font more main-color"
              href="/about/about-dark/"
            >
              Read More
            </a>
          </div>
          <div
            className="col-lg col-md-6 item bg-img"
            style={{ backgroundImage: 'url("/assets/photographer-6.jpg")' }}
          >
            <h6 className="numb">04</h6>
            <h5>Furniture Design</h5>
            <p>
              We provide all equipment and services, etc and ensure a safe and
              secure project site.
            </p>
            <a
              className="custom-font more main-color"
              href="/about/about-dark/"
            >
              Read More
            </a>
          </div>
          <div
            className="col-lg col-md-6 item bg-img"
            style={{ backgroundImage: 'url("/assets/photographer-7.jpg")' }}
          >
            <h6 className="numb">05</h6>
            <h5>Urban Design</h5>
            <p>
              We provide all equipment and services, etc and ensure a safe and
              secure project site.
            </p>
            <a
              className="custom-font more main-color"
              href="/about/about-dark/"
            >
              Read More
            </a>
          </div>
        </div>
      </div>
    </>
  );
};

export default GalleryCardContainer;
