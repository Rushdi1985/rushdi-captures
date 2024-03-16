"use client"; // Error components must be Client Components

import Button from "@/components/Shared/Button/Button";
import Container from "@/components/Shared/Container/Container";
import Title from "@/components/Shared/Title/Title";
import { useEffect } from "react";

export default function Error({ error, reset }) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error(error);
  }, [error]);

  return (
    <Container className={"error__container"}>
      <Title text="Something went wrong!" />
      <Button
        text={"Try again"}
        onClick={
          // Attempt to recover by trying to re-render the segment
          () => reset()
        }
      />
    </Container>
  );
}
