import { jwtVerify } from "jose";

const AuthUser = async (request) => {
  const token = request.cookies?.get("token")?.value;

  if (!token) return false;

  try {
    const secret = new TextEncoder().encode(process.env.TOKEN_SECRET);

    const extractAuthUserInfo = await jwtVerify(token, secret);
    

    if (extractAuthUserInfo) return extractAuthUserInfo;
  } catch (error) {
    console.log({error});
    return false;
  }
};

export default AuthUser;
