import { isFixtureMode } from "@/lib/server/auth";
import AuthUser from "@/libs/authUser";
import { connectToDb } from "@/libs/connectToDb";
import User from "@/models/User";

import bcryptjs from "bcryptjs";
import { NextResponse } from "next/server";

export async function POST(request) {
  // Sample-data builds never create accounts, reset passwords or send email.
  if (isFixtureMode()) return NextResponse.json({ error: "Not available in the review preview." }, { status: 404 });
  try {
    await connectToDb();

    const currentUser = await AuthUser(request);
    if (!currentUser?.payload?.email) {
      return NextResponse.json(
        { message: "You must be signed in to create an account." },
        { status: 401 }
      );
    }

    const reqBody = await request.json();
    const { username, email, password } = reqBody;


    //check user already exists
    const user = await User.findOne({ email });

    if (user) {
      return NextResponse.json(
        { error: "User already exists" },
        { status: 400 }
      );
    }

    //hash password
    const salt = await bcryptjs.genSalt(10);
    const hashedPassword = await bcryptjs.hash(password, salt);

    const newUser = new User({
      username,
      email,
      password: hashedPassword,
    });

    const savedUser = await newUser.save();

    return NextResponse.json(
      {
        success: true,
        message: "Account created successfully.",
        user: {
          _id: savedUser._id,
          username: savedUser.username,
          email: savedUser.email,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
