"use client";
import PortfolioCard from "@/components/Home/HomePortfolio/PortfolioCard";
import Container from "@/components/Shared/Container/Container";
import Title from "@/components/Shared/Title/Title";
import { authHeaders } from "@/constants/getCookies";
import {
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  FormControlLabel,
  TextField,
} from "@mui/material";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { FaBackward } from "react-icons/fa";

const Album = ({ data: { data, galleryTitle }, isAdmin = true }) => {
  const [isEditModal, setIsEditModal] = useState(null);

  const { album } = useParams();
  const { refresh, back } = useRouter();

  const handleChange = (e) => {
    setIsEditModal({
      ...isEditModal,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async () => {
    if (!isEditModal) return;
    try {
      const res = await fetch("/api/gallery/album", {
        method: "POST",
        body: JSON.stringify({ ...isEditModal, galleryId: album }),
        headers: authHeaders,
      });
      const data = await res.json();

      if (res.ok) {
        toast.success("Album created successfully");
        setIsEditModal(null);
        refresh();
      } else {
        toast.error(data.error ? data.error : "Something went wrong");
      }
    } catch (error) {
      toast.error(error?.message);
    }
  };

  return (
    <div>
      {" "}
      <Title styles={{ textAlign: "center", marginTop: "10px" }}>
        {galleryTitle?.concat(" Albums") || "Album Page"}
      </Title>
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
            Add New Album
          </Button>
        </>
      )}
      <Container>
        <Box className="portfolio__cards">
          {data &&
            data?.map((item, index) => (
              <PortfolioCard
                key={index}
                item={item}
                isAdmin={isAdmin}
                href={`/${isAdmin ? "dashboard/" : ""}galleries/${album}/${
                  item._id
                }`}
              />
            ))}
        </Box>
      </Container>
      <Dialog
        // fullScreen={fullScreen}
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
            multiline
            rows={4}
          />
          <FormControlLabel
            control={
              <Checkbox
                defaultValue={isEditModal?.featured || false}
                checked={!!isEditModal?.featured || false}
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
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIsEditModal(null)}>Close</Button>
          <Button variant="contained" onClick={handleSubmit} autoFocus>
            Add New
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default Album;
