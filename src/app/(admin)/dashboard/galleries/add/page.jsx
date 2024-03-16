"use client";

import Title from "@/components/Shared/Title/Title";

import { getGalleries, postGallery } from "@/service/storiesData";
import { Button, Divider, TextField } from "@mui/material";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import "./AddPortfolio.css";
const AddPortfolioPage = () => {
  const [values, setValues] = useState({
    title: "",
    description: "",
    location: "",
  });

  const [loading, setLoading] = useState(false);

  const [isFeatured, setIsFeatured] = useState(false);

  const resetForm = () => {
    setValues({
      title: "",
      description: "",
    });
    setIsFeatured(false);
  };
  const { push, refresh } = useRouter();

  const handleUpload = async () => {
    if (!values.title || !values.description) return;

    const data = {
      title: values.title,
      description: values.description,
      featured: isFeatured,
    };

    try {
      setLoading(true);
      const result = await postGallery(data);

      if (result.success) {
        toast.success("Gallery added successfully");
        resetForm();
        getGalleries();
        refresh("/dashboard/galleries");
        push("/dashboard/galleries");
      } else {
        const error = await result.json();
        toast.error(error?.error || "Something went wrong");
      }
    } catch (error) {
      toast.error(error?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="add__portfolio__page">
      <Title
        ish1={true}
        text={"Add Your New Gallery"}
        className="add__portfolio__page__title"
      />

      <Divider variant="middle" sx={{ mt: 2, borderStyle: "dashed" }} />
      <form>
        {/* <input type="description" placeholder="Title" /> */}
        <TextField
          sx={{ width: "100%" }}
          margin="normal"
          required
          fullWidth
          label="Title"
          variant="outlined"
          value={values.title}
          onChange={(e) => setValues({ ...values, title: e.target.value })}
        />
        <TextField
          sx={{ width: "100%" }}
          margin="normal"
          required
          fullWidth
          label="Description"
          variant="outlined"
          multiline
          value={values.description}
          onChange={(e) =>
            setValues({ ...values, description: e.target.value })
          }
          rows={4}
        />

        <Divider variant="middle" sx={{ my: 4, borderStyle: "dashed" }} />

        <Button
          variant="contained"
          color="success"
          size="large"
          disabled={!values.title || !values.description || loading}
          onClick={handleUpload}
        >
          {loading ? "adding..." : "add now"}
        </Button>
      </form>
    </section>
  );
};

export default AddPortfolioPage;
