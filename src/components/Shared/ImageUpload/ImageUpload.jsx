const cloudinaryUpload = async (files) => {
  let urls = [];
  try {
    for (const image of files) {
      const formData = new FormData();
      formData.append("file", image);
      formData.append("upload_preset", process.env.NEXT_PUBLIC_UPLOAD_PRESET);

      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUD_NAME}/auto/upload`,
        {
          method: "POST",
          body: formData,
        }
      );

      if (!response.ok) {
        throw new Error("Failed to upload image to Cloudinary");
      }

      const responseData = await response.json();
      urls.push(responseData.secure_url);
    }

    return urls;
  } catch (error) {
    console.error("Error uploading images to Cloudinary:", error);
    throw error;
  }
};

export default cloudinaryUpload;
// formData.append("upload_preset", process.env.NEXT_PUBLIC_UPLOAD_PRESET);

// const response = await fetch(
//   `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUD_NAME}/auto/upload`,
//   {
//     method: "POST",
//     body: formData,
//   }
// );
