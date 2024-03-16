import { connectToDb } from "@/libs/connectToDb";
import User from "@/models/User";
import bcryptjs from "bcryptjs";
import { SignJWT } from "jose";
import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    await connectToDb();
    const reqBody = await request.json();
    const { email, password } = reqBody;

    // Check if user exists
    const user = await User.findOne({ email });
    if (!user) {
      return NextResponse.json(
        { error: "User doesn't exist" },
        { status: 404 }
      );
    }
    // Check if the password is valid
    const validPassword = await bcryptjs.compare(password, user.password);

    if (!validPassword) {
      return NextResponse.json({ error: "Invalid Password" }, { status: 401 });
    }

    // Create token data
    const tokenData = {
      id: user._id,
      username: user.username,
      email: user.email,
    };

    // Create token
    const secret = new TextEncoder().encode(process.env.TOKEN_SECRET);
    const alg = "HS256";
    const token = await new SignJWT(tokenData)
      .setProtectedHeader({ alg })
      .setIssuedAt()
      .setExpirationTime("2h")
      .sign(secret);
    const response = NextResponse.json(
      {
        message: "Login Successful",
        success: true,
      },
      { status: 202 }
    );
    response.cookies.set({
      name: "token",
      value: `${token}`,
      duration: "2h",
      // httpOnly: true,
      // secure: true,
    });
    return response;
  } catch (error) {
    console.log({error});
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    ).redirect("/login");
  }
}
