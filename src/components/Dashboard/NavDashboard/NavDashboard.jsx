"use client";

import LogoutButton from "@/components/Shared/LogoutButton/LogoutButton";
import { userData } from "@/service/userData";
import { useEffect, useState } from "react";
import Drawer from "../Drawer/Drawer";
import "./NavDashboard.css";

const NavDashboard = () => {
  const [user, setUser] = useState(null);

  const fetchUser = async () => {
    try {
      const res = await userData();
      setUser(res?.data);
    } catch (error) {
      console.log(error);
    }
  };
  useEffect(() => {
    fetchUser();
  }, []);

  return (
    <header>
      <nav className="nav__container">
        <Drawer />
        {/* <Link href={"/"} className="logo">
          logo
        </Link> */}
        <div className="list__main">
          <ul className={"list__container extra"}>
            <li>
              <span>welcome </span>
              <span className="user__name">{user?.username}</span>
            </li>
            <LogoutButton />

            {/* <li>
            </li> */}
          </ul>
        </div>
      </nav>
    </header>
  );
};

export default NavDashboard;
