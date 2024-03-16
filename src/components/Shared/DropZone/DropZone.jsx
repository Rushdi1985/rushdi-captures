import { Button } from "@mui/material";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { useDropzone } from "react-dropzone";
import { MdAddPhotoAlternate } from "react-icons/md";
import "./DropZone.css";

export function DropZone({ onFileUpload, multiple = false, uploaded = false }) {

  const [imagePreviews, setImagePreviews] = useState([]);
  const [acceptedFiles, setAcceptedFiles] = useState([]);

  const { getRootProps, getInputProps } = useDropzone({
    accept: {
      "image/*": [],
    }, // Accept only image files
    multiple: multiple, // Allow multiple files
    maxSize: 5 * 1024 * 1024, // 5MB

    onDrop: (acceptedFiles) => {
      // Create image previews for dropped files
      const previews = acceptedFiles.map((file) => URL.createObjectURL(file));
      setImagePreviews((prevPreviews) => [...prevPreviews, ...previews]);

      // Store accepted files in state
      setAcceptedFiles((prevFiles) => [...prevFiles, ...acceptedFiles]);

      // Pass the accepted files to the parent component
      onFileUpload(acceptedFiles);
    },
  });

  const handleReset = useCallback(() => {
    // Revoke object URLs to prevent memory leaks
    imagePreviews.forEach((preview) => URL.revokeObjectURL(preview));
    onFileUpload([]);
    setImagePreviews([]);
    setAcceptedFiles([]);
  }, [imagePreviews, onFileUpload]);

  useEffect(() => {
    if (uploaded) {
      handleReset();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uploaded]);

  const handleRemoveImage = (index) => {
    // Revoke the object URL and remove the image preview
    URL.revokeObjectURL(imagePreviews[index]);
    const updatedPreviews = [...imagePreviews];
    updatedPreviews.splice(index, 1);
    setImagePreviews(updatedPreviews);

    // Remove the corresponding file from the accepted files
    const updatedFiles = [...acceptedFiles];
    updatedFiles.splice(index, 1);
    setAcceptedFiles(updatedFiles);

    // Pass the updated accepted files to the parent component
    onFileUpload(updatedFiles);
  };

  return (
    <section className="dropzone__container">
      <aside>
        <ul>
          {imagePreviews.map((preview, index) => (
            <li key={index}>
              <Image
                src={preview}
                className="dropzone__image"
                alt={`Preview ${index}`}
                height={100}
                width={300}
              />
              {acceptedFiles[index].path} -{" "}
              {Math.round(acceptedFiles[index].size / 1024)} KB
              <Button
                onClick={() => handleRemoveImage(index)}
                variant="outlined"
                sx={{
                  width: "fit-content",
                }}
              >
                Remove
              </Button>
            </li>
          ))}
        </ul>
        {imagePreviews.length > 0 && (
          <Button
            className={"dropzone__reset__button"}
            onClick={handleReset}
            text="Reset"
          />
        )}
      </aside>
      {((!imagePreviews.length > 0 && !multiple) || multiple) && (
        <div {...getRootProps({ className: "dropzone" })}>
          <input {...getInputProps()} />
          <div>
            <div>
              <MdAddPhotoAlternate size={50} />
            </div>
            Drag &apos;n&apos; drop some image files here, or click to select
            image files
            <br />
            <small>Max size: 5MB</small>
          </div>
        </div>
      )}
    </section>
  );
}
