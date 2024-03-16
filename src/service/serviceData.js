import { baseURL } from "@/constants/getCookies";

export const getServiceData = async () => {
  try {
    const res = await fetch(`${baseURL}/api/services`, {
      method: "GET",
      headers: {
        "Content-type": "application/json",
      },

      next: {
        tags: ["service"],
        revalidate: 1,
      },
    });
    if(!res.ok) {
      throw new Error('Failed to fetch data');
    }
    const data = await res.json();
    return data;
  } catch (error) {
    console.log('error from getServiceData',error);
  }
};

export const getSingleServiceData = async (title) => {
  try {
    const res = await fetch(`${baseURL}/api/services/${title}`, {
      method: "GET",
      headers: {
        "Content-type": "application/json",
      },
      // next: {
      //     tags: ['service']
      // }
      next: {
        revalidate: 1,
      },
    });
    const data = await res.json();
    return data;
  } catch (error) {
    console.log("error from getSingleServiceData", error);                  
  }
};
// export const updateServiceData = async (editedData) => {
//     try {
//         const res = await fetch(`/api/portfolio/${editedData?._id}`, {
//             method: "PUT",
//             headers: authHeaders,
//             body: JSON.stringify(editedData),
//           });
//           const data = await res.json();
//         return data;
//     } catch (error) {
//         console.log({ error });
//     }
// }
