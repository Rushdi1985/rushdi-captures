import { NextResponse } from "next/server";

export function handleValidationError(error) {
  if (error.name === "ValidationError") {
    const message = Object.values(error.errors).map((value) => value.message);
    return NextResponse.json(
      {
        error: message,
      },
      { status: 400 }
    );
  }else if (error.name === "CastError") {
    return NextResponse.json(
      {
        error: "Invalid ID format",
      },
      { status: 400 }
    );
  } else if (error.name === "AuthorizationError") {
    return NextResponse.json(
      {
        error: "Unauthorized",
      },
      { status: 401 }
    );
  } else if (error.name === "NotFoundError") {
    return NextResponse.json(
      {
        error: "Resource not found",
      },
      { status: 404 }
    );
  } else if (error.name === "DuplicateKeyError") {
    return NextResponse.json(
      {
        error: "Duplicate key",
      },
      { status: 409 }
    );
  } else if (error.name === "InvalidTokenError") {
    return NextResponse.json(
      {
        error: "Invalid token",
      },
      { status: 401 }
    );
  } else if (error.name === "AuthenticationError") {
    return NextResponse.json(
      {
        error: "Authentication failed",
      },
      { status: 401 }
    );
  }
  return NextResponse.json({ error: error.message }, { status: 500 });
}
