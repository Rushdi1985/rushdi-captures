"use client";
import FullScreenLoading from "@/components/Shared/Loader/FullScreenLoading";
import OptimizeImage from "@/components/Shared/OptimizeImage/OptimizeImage";
import { Box, Button, Container } from "@mui/material";
import ImageList from "@mui/material/ImageList";
import ImageListItem from "@mui/material/ImageListItem";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { FaBackward, FaTrash } from "react-icons/fa";
import "./ImageView.css";
const ImageView = ({ data }) => {
  const [hovered, setHovered] = useState(false);
  const { refresh, back } = useRouter();
  const [loading, setLoading] = useState(false);
  const params = useParams();

  const handleDeleteClick = async (e, photo) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this image?"
    );
    e.stopPropagation();
    if (!confirmed) return;
    try {
      setLoading(true);
      const res = await fetch(
        `/api/story/deleteOtherImages?title=${params.title}`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(photo),
        }
      );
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
  if (loading) return <FullScreenLoading message="Deleting image" />;
  return (
    <>
      <Button
        variant="contained"
        startIcon={<FaBackward />}
        sx={{
          m: 1,
          position: "fixed",
          top: "60px",
          left: "80px",
          width: "fit-content",
        }}
        onClick={() => back()}
        color="success"
        size="small"
        align="right"
      >
        {" "}
        Back
      </Button>
      <Container sx={{ mt: 2 }}>
        <ImageList
          // variant="masonry"
          gap={12}
          sx={{
            mb: 8,
            gridTemplateColumns:
              "repeat(auto-fill, minmax(280px, 1fr))!important",
          }}
        >
          {data?.map((item) => (
            <Box key={item} position={"relative"}>
              <ImageListItem cols={item.cols || 1} rows={item.rows || 1}>
                {/* <Image
              src={item}
              alt={item?.title || ""}
              height={121}
              width={400}
            /> */}
                <OptimizeImage src={item} alt={item?.title || ""} />
              </ImageListItem>
              <span
                // startIcon={<DeleteIcon />}
                onClick={(e) => handleDeleteClick(e, item)}
                className={"image-deletes"}
              >
                <FaTrash />
              </span>
            </Box>
          ))}
        </ImageList>
      </Container>
    </>
  );
};

export default ImageView;
