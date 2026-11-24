import { authKey } from "@/lib/authKey";
import { jwtVerify } from "jose";

const AuthUser = async (request) => {
  const token = request.cookies?.get("token")?.value;

  if (!token) return false;

  try {
    const secret = authKey();

    const extractAuthUserInfo = await jwtVerify(token, secret);
    

    if (extractAuthUserInfo) return extractAuthUserInfo;
  } catch (error) {
    console.log({error});
    return false;
  }
};

export default AuthUser;
