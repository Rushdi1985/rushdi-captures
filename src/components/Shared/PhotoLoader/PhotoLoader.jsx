"use client";
import { useEffect, useState } from "react";

const usePhotoLoader = (imageData) => {
  const [photos, setPhotos] = useState([]);

  const loadImage = (imageUrl, callback) => {
    const img = new Image();
    img.src = imageUrl;

    img.onload = () => {
      callback({ width: img.width, height: img.height });
    };

    img.onerror = (err) => {
      console.log("img error");
      console.error(err);
      callback({ width: 0, height: 0 });
    };
  };

  useEffect(() => {
    setPhotos([]);
    const breakpoints = [3840, 2400, 1080, 640, 384, 256, 128, 96, 64, 48];

    try {
      if (imageData) {
        imageData.forEach((item) => {
          loadImage(item.image, (dimensions) => {
            const srcset = breakpoints.map((breakpoint) => ({
              src: item.image,
              width: breakpoint,
              height: Math.round(
                (dimensions.height / dimensions.width) * breakpoint
              ),
            }));

            const photo = {
              src: item.image,
              srcset: srcset,
              title: item?.title,
              description: item?.description,
              featured: item?.featured,
              width: dimensions.width,
              height: dimensions.height,
            };

            setPhotos((prevPhotos) => [...prevPhotos, photo]);
          });
        });
      }
    } catch (error) {
      console.log(error);
    }
  }, [imageData]);

  const uniquePhotos = photos.filter((photo, index) => {
    return photos.findIndex((p) => p.src === photo.src) === index;
  });

  return uniquePhotos;
};

export default usePhotoLoader;
