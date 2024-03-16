import cloudinary from "cloudinary";

cloudinary.v2.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUD_NAME,  
  api_key: process.env.NEXT_PUBLIC_API_KEY,  
  api_secret: process.env.NEXT_PUBLIC_API_SECRET,
});
export async function deleteFromCloudinary(url) {
    const id = url?.split("/")?.pop()?.split(".")?.[0];

  try {
    const result = await cloudinary.v2.api.delete_resources([id], {
      type: "upload",
      resource_type: "image",
    });

    return result;
  } catch (error) {
    return error;
  }
}
