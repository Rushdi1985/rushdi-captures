'use client';

import { userData } from "@/service/userData";
import { useEffect, useState } from "react";

const useAdmin = () => {
    const [isAdmin, setIsAdmin] = useState(false);

    useEffect(() => {
      const fetchData = async () => {
        const adminData = await userData();
  
        setIsAdmin(adminData?.data?.isAdmin);
      };
      fetchData();
    }, []);
  return [isAdmin];
}

export default useAdmin