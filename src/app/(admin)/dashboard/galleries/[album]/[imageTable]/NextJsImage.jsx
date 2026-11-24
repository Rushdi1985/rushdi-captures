"use client";
import { authHeaders } from "@/constants/getCookies";
import Image from "next/image";
import { useRouter } from "next/navigation";
import "./NextJsImage.css";

import FullScreenLoading from "@/components/Shared/Loader/FullScreenLoading";
import { useState } from "react";
import toast from "react-hot-toast";
import { FaTrash } from "react-icons/fa";
import { MdFavorite } from "react-icons/md";

export default function NextJsImage({
  context,
  alt,
  title,
  sizes,
  className,
}) {
  const { data, isAdmin, ...photo } = context.photo;
  const [hovered, setHovered] = useState(false);
  const { refresh } = useRouter();
  const [loading, setLoading] = useState(false);

  const handleDeleteClick = async (e, photo) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this image?"
    );
    e.stopPropagation();
    if (!confirmed) return;
    try {
      setLoading(true);
      const res = await fetch(`/api/gallery/album/1?id=${photo.src}`, {
        method: "DELETE",
        headers: authHeaders,
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("Image deleted successfully");

        refresh();
      } else {
        toast.error(data.error ? data.error : "Something went wrong");
      }
    } catch (error) {
      console.log({ error });
    } finally {
      setLoading(false);
    }
  };
  const handleFeaturedClick = async (e, photo) => {
    const confirmed = window.confirm(
      "Are you sure you want to featured this image?"
    );
    e.stopPropagation();
    if (!confirmed) return;
    try {
      setLoading(true);
      const res = await fetch(`/api/gallery/album/1?id=${photo.src}`, {
        method: "PUT",
        headers: authHeaders,
      });

      if (res.ok) {
        toast.success("Image featured successfully");
        refresh();
      } else {
        const error = await res.json();
        toast.error(error?.error || "Something went wrong");
      }
    } catch (error) {
      console.log({ error });
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <FullScreenLoading message="Please Wait..." />;

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: "relative",
        width: "100%",
        aspectRatio: `${photo.width} / ${photo.height}`,
      }}
      key={photo.src}
      className="image-container"
    >
      <Image
        fill
        src={photo}
        placeholder={"blurDataURL" in photo ? "blur" : undefined}
        loading="lazy"
        className="image"
        {...{ alt, title, sizes, className }}
      />
      {hovered && isAdmin && (
        <>
          {!photo?.featured ? (
            <span
              // startIcon={<DeleteIcon />}
              onClick={(e) => handleFeaturedClick(e, photo)}
              className={"image-updates"}
            >
              <MdFavorite />
            </span>
          ) : null}
          <span
            // startIcon={<DeleteIcon />}
            onClick={(e) => handleDeleteClick(e, photo)}
            className={"image-deletes"}
          >
            <FaTrash />
          </span>
        </>
      )}
    </div>
  );
}
