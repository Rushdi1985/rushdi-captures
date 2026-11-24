"use client";
import { authHeaders } from "@/constants/getCookies";
import { getGalleries } from "@/service/storiesData";
import {
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  FormControl,
  FormControlLabel,
  InputLabel,
  MenuItem,
  Select,
  TextField,
} from "@mui/material";
import { useParams, usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { FaEdit, FaTrash } from "react-icons/fa";

const StoryEdit = ({ item }) => {
  const [isEditModal, setIsEditModal] = useState(null);
  const [loading, setLoading] = useState(false);

  const pathName = usePathname();
  const params = useParams();
  const { refresh } = useRouter();

  let deleteLink = `/api/gallery?id=${item._id}`;
  let editLink = `/api/gallery?updateId=${item._id}`;
  if (pathName.includes(params.album)) {
    deleteLink = `/api/gallery/album?id=${item._id}`;
    editLink = `/api/gallery/album?updateId=${item._id}&galleryId=${params.album}`;
  }

  const handleDeleteClick = async (e, photo) => {
    e.stopPropagation();
    const confirmed = window.confirm(
      "Are you sure you want to delete this image?"
    );

    if (confirmed) {
      try {
        const res = await fetch(deleteLink, {
          method: "DELETE",
          headers: authHeaders,
        });
        if (res.ok) {
          await getGalleries();
          toast.success("Image deleted successfully");
          refresh();
        } else {
          const error = await res.json();
          toast.error(error?.error || "Something went wrong");
        }
      } catch (error) {
        toast.error(error.message || "Something went wrong");
      }
    }
  };

  const handleEditClick = async (e, edit) => {
    e.stopPropagation();
    setIsEditModal(edit);
  };

  const handleChange = (e) => {
    setIsEditModal({
      ...isEditModal,
      [e.target.name]: e.target.value,
    });
  };

  const handleUpdate = async () => {
    if (!isEditModal) return;

    try {
      setLoading(true);
      const res = await fetch(editLink, {
        method: "PUT",
        body: JSON.stringify({
          title: isEditModal.title,
          description: isEditModal.description,
          featured: isEditModal.featured,
          // Gallery-only fields; ignored by the album schema.
          category: isEditModal.category,
          coverImage: isEditModal.coverImage,
        }),
        headers: authHeaders,
      });
      const data = await res.json();

      if (data.success) {
        await getGalleries();
        toast.success("Updated successfully");
        setIsEditModal(null);
        refresh();
      } else {
        toast.error(data.message || "Something went wrong");
      }
    } catch (error) {
      toast.error(error.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };
  return (
    <>
      <span
        onClick={(e) => handleDeleteClick(e, item)}
        className={"image-delete"}
      >
        <FaTrash />
      </span>
      <span onClick={(e) => handleEditClick(e, item)} className={"image-edit"}>
        <FaEdit />
      </span>

      <Dialog
        open={!!isEditModal}
        fullWidth
        onClose={() => setIsEditModal(null)}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        <DialogTitle id="alert-dialog-title">
          {"Create A New Album"}
        </DialogTitle>
        <DialogContent>
          <DialogContentText id="alert-dialog-description"></DialogContentText>
          <TextField
            margin="normal"
            name="title"
            label="Album Name"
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
          {!pathName.includes(params.album) && (
            <>
              <FormControl fullWidth margin="normal">
                <InputLabel id="gallery-edit-category-label">
                  Category
                </InputLabel>
                <Select
                  labelId="gallery-edit-category-label"
                  name="category"
                  label="Category"
                  value={isEditModal?.category || "other"}
                  onChange={handleChange}
                >
                  <MenuItem value="portraits">Portraits &amp; Families</MenuItem>
                  <MenuItem value="events">Events &amp; Concert</MenuItem>
                  <MenuItem value="landscape">Nature &amp; Landscape</MenuItem>
                  <MenuItem value="documentary">Documentary</MenuItem>
                  <MenuItem value="wedding">Wedding</MenuItem>
                  <MenuItem value="strangers">Strangers</MenuItem>
                  <MenuItem value="other">Other</MenuItem>
                </Select>
              </FormControl>
              <TextField
                margin="normal"
                name="coverImage"
                label="Cover Image URL (optional)"
                fullWidth
                value={isEditModal?.coverImage || ""}
                onChange={handleChange}
                helperText="Paste a Cloudinary URL. Leave blank to auto-use the featured album image."
              />
            </>
          )}
          {pathName.includes(params.album) && (
            <FormControlLabel
              control={
                <Checkbox
                  checked={isEditModal?.featured}
                  onChange={(e) =>
                    setIsEditModal({
                      ...isEditModal,
                      featured: e.target.checked,
                    })
                  }
                  name="featured"
                />
              }
              label="Set As Featured Now"
            />
          )}
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setIsEditModal(null)}
            disabled={loading || !isEditModal}
          >
            Close
          </Button>
          <Button
            variant="contained"
            disabled={loading}
            onClick={handleUpdate}
            autoFocus
          >
            Update Now
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default StoryEdit;
