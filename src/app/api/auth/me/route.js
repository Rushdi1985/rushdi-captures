import AuthUser from "@/libs/authUser";
import { connectToDb } from "@/libs/connectToDb";
import User from "@/models/User";
import { NextResponse } from "next/server";

export async function GET(request) {
  try {
    await connectToDb();
    const auth = await AuthUser(request);
    if (auth?.payload?.email) {
      const user = await User.findOne({ email: auth?.payload?.email }).select(
        "-password"
      );
      return NextResponse.json(
        {
          data: user,
          status: true,
        },
        {
          status: 200,
        }
      );
    }
    return NextResponse.json(
      {
        data: null,
        status: false,
      },{
        status: 401,
      }
    )
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}