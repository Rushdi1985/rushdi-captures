"use client";
// import Button from "@/components/Shared/Button/Button";
import Input from "@/components/Shared/ContactForm/Input";
import OptimizeImage from "@/components/Shared/OptimizeImage/OptimizeImage";
import Title from "@/components/Shared/Title/Title";
import { Button } from "@mui/material";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import "./login.css";
const LoginPage = () => {
  const { replace } = useRouter();
  const search = useSearchParams();
  const from = search.get("redirectUrl") || "/dashboard";
  const [loading, setLoading] = useState(false);
  const handleLogin = async (e) => {
    e.preventDefault();
    const { email, password } = e.target;
    try {
      setLoading(true);
      const res = await fetch("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: email.value,
          password: password.value,
        }),
      });
      if (res.status === 202) {
        toast.success("Logged in successfully");
        replace(from);
      } else {
        const data = await res.json();
        toast.error(data.error || "Something went wrong");
      }
    } catch (error) {
      toast.error(error.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };
  return (
    <section className="login__section__container">
      <div className="login__container">
        <OptimizeImage
          src="/assets/login.png"
          sizes="(min-width: 1880px) 700px, calc(36.05vw + 30px)"
          relativeClass={"login__image"}
        />
        <form onSubmit={handleLogin} className="contact__form">
          <Title text={"Admin Login"} />
          <Input
            type={"email"}
            placeholder={"Email"}
            required
            name={"email"}
            // onChange={handleValue}
            // value={formValue.email}
          />
          <Input
            type={"password"}
            placeholder={"Password"}
            required
            name={"password"}
            // onChange={handleValue}
            // value={formValue.password}
          />
          <Button
            disabled={loading}
            type="submit"
            variant="contained"
            color="success"
            size="large"
          >
            {loading ? "Login..." : "Login"}
          </Button>
          {/* <Button
            type="submit"
            text={"Login"}
            className={"login__btn"}
            required
          /> */}
        </form>
      </div>
    </section>
  );
};

export default LoginPage;
