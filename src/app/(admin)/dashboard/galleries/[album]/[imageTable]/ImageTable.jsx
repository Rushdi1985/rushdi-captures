"use client";
import Captions from "yet-another-react-lightbox/plugins/captions";
import "yet-another-react-lightbox/plugins/captions.css";

import Title from "@/components/Shared/Title/Title";
import {
  Button,
  Checkbox,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  FormControlLabel,
  TextField,
} from "@mui/material";
import { useRef, useState } from "react";

import Lightbox from "yet-another-react-lightbox";
import "yet-another-react-lightbox/styles.css";

import { DropZone } from "@/components/Shared/DropZone/DropZone";
import cloudinaryUpload from "@/components/Shared/ImageUpload/ImageUpload";
import usePhotoLoader from "@/components/Shared/PhotoLoader/PhotoLoader";
import { authHeaders } from "@/constants/getCookies";
import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import toast from "react-hot-toast";
import { FaBackward } from "react-icons/fa";
import PhotoAlbum from "react-photo-album";
import Fullscreen from "yet-another-react-lightbox/plugins/fullscreen";
import Slideshow from "yet-another-react-lightbox/plugins/slideshow";
import Thumbnails from "yet-another-react-lightbox/plugins/thumbnails";
import "yet-another-react-lightbox/plugins/thumbnails.css";
import Zoom from "yet-another-react-lightbox/plugins/zoom";
import NextJsImage from "./NextJsImage";

const ImageTable = ({ data: { data, albumTitle }, isAdmin = true }) => {
  const [isEditModal, setIsEditModal] = useState(null);
  const imageTable = useParams().imageTable;
  const captionsRef = useRef(null);
  const [index, setIndex] = useState(-1);

  const [files, setFiles] = useState([]);

  const [loading, setLoading] = useState(false);
  const [isUploaded, setIsUploaded] = useState(false);
  const [isDisable, setIsDisable] = useState(false);
  const [showFeatured, setShowFeatured] = useState(false);

  const { refresh, back } = useRouter();
  const photos = usePhotoLoader(data);

  const handleChange = (e) => {
    setIsEditModal({
      ...isEditModal,
      [e.target.name]: e.target.value,
    });
  };

  useEffect(() => {
    if (!files.length) {
      setLoading(true);
    } else {
      setLoading(false);
    }
    if (files.length > 1) {
      setShowFeatured(true);
      setIsEditModal((prev) => ({
        ...prev,
        featured: false,
      }));
    } else {
      setShowFeatured(false);
    }
  }, [files.length]);

  const handleFileUpload = (acceptedFiles) => {
    setFiles(acceptedFiles);
  };
  const handleSubmit = async () => {
    try {
      setLoading(true);
      setIsDisable(true);
      const imageUrls = await cloudinaryUpload(files);

      const res = await fetch(`/api/gallery/album/${imageTable}`, {
        method: "POST",
        body: JSON.stringify({
          ...isEditModal,
          image: imageUrls,
        }),
        headers: authHeaders,
      });

      if (res.ok) {
        toast.success("Image added successfully");
        setIsEditModal(null);
        setIsUploaded(true);
        refresh();
      } else {
        const error = await res.json();
        toast.error(error?.error || "Something went wrong");
      }
    } catch (error) {
      console.log({ error });
      toast.error(error.message || "Something went wrong");
    } finally {
      setLoading(false);
      setIsDisable(false);
    }
  };

  return (
    <Container>
      {" "}
      <Title styles={{ textAlign: "center", marginTop: "10px" }}>
        {albumTitle?.concat(" Photos") || "photos"}
      </Title>
      <Button
        variant="contained"
        startIcon={<FaBackward />}
        sx={{
          m: 1,
          position: "fixed",
          top: "60px",
          left: "60px",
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
      {isAdmin && (
        <>
          <Button
            variant="contained"
            sx={{
              m: 1,
              position: "fixed",
              top: "60px",
              right: "0",
              width: "fit-content",
            }}
            onClick={() => setIsEditModal(true)}
            color="success"
            size="small"
            align="right"
          >
            {" "}
            Add New Photos
          </Button>
        </>
      )}
      <PhotoAlbum
        photos={photos.map((photo, index) => ({
          ...photo,
          isAdmin,
          data,
        }))}
        renderPhoto={NextJsImage}
        layout="masonry"
        key={imageTable + 1}
        // columns={3}
        // targetRowHeight={150}
        // defaultContainerWidth={500}
        // spacing={20}
        columns={(containerWidth) => {
          if (containerWidth < 400) return 1;
          if (containerWidth < 800) return 3;
          return 4;
        }}
        onClick={({ index }) => setIndex(index)}
        sizes={{
          size: "calc(100vw - 40px)",
          sizes: [
            { viewport: "(max-width: 299px)", size: "calc(100vw - 10px)" },
            { viewport: "(max-width: 599px)", size: "calc(100vw - 20px)" },
            { viewport: "(max-width: 1199px)", size: "calc(100vw - 30px)" },
          ],
        }}
      />
      <Lightbox
        slides={photos}
        captions={{ ref: captionsRef }}
        on={{
          click: () => {
            (captionsRef.current?.visible
              ? captionsRef.current?.hide
              : captionsRef.current?.show)?.();
          },
        }}
        open={index >= 0}
        index={index}
        close={() => setIndex(-1)}
        plugins={[Fullscreen, Slideshow, Thumbnails, Zoom, Captions]}
      />
      <Dialog
        // fullScreen={fullScreen}
        open={!!isEditModal}
        fullWidth
        onClose={() => setIsEditModal(null)}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        <DialogTitle id="alert-dialog-title">
          {"Create A New Photos"}
        </DialogTitle>
        <DialogContent>
          <DialogContentText id="alert-dialog-description"></DialogContentText>
          <TextField
            margin="normal"
            name="title"
            label="Title Name"
            fullWidth
            value={isEditModal?.title || ""}
            onChange={handleChange}
          />
          <TextField
            margin="normal"
            name="description"
            label="Description"
            fullWidth
            value={isEditModal?.description || ""}
            onChange={handleChange}
          />
          {!showFeatured && (
            <FormControlLabel
              control={
                <Checkbox
                  defaultValue={isEditModal?.featured || false}
                  checked={isEditModal?.featured || false}
                  onChange={(e) =>
                    setIsEditModal({
                      ...isEditModal,
                      featured: e.target.checked,
                    })
                  }
                />
              }
              label="Set As Home Featured Now"
            />
          )}
          <DialogContentText my={1}>Choose your image</DialogContentText>

          <DropZone
            onFileUpload={handleFileUpload}
            multiple={!isEditModal?.featured}
            uploaded={isUploaded}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIsEditModal(null)} disabled={isDisable}>
            Close
          </Button>
          <Button
            variant="contained"
            disabled={files.length === 0 || isDisable}
            onClick={handleSubmit}
            autoFocus
          >
            Add New
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default ImageTable;
