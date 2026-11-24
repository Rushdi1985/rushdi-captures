import { connectToDb } from "@/libs/connectToDb";
import { handleValidationError } from "@/libs/validationError";
import Session from "@/models/Sessions/SessionModel";
import { previewModeBlock, requireAdmin, isId } from "@/lib/server/auth";
import { revalidateContent } from "@/lib/server/revalidate";
import { sessionPayload } from "@/lib/server/sessions";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await connectToDb();
    const data = await Session.find({}).sort({ order: 1, createdAt: 1 }).lean();
    return NextResponse.json({ success: true, data });
  } catch (err) {
    return handleValidationError(err);
  }
}

export async function POST(request) {
  const { error } = await requireAdmin(request);
  if (error) return error;
  const blocked = previewModeBlock();
  if (blocked) return blocked;
  try {
    await connectToDb();
    const { data, errors } = sessionPayload(await request.json());
    if (errors.length) return NextResponse.json({ error: errors }, { status: 400 });
    if (await Session.exists({ slug: data.slug })) data.slug = `${data.slug}-${Date.now().toString(36)}`;
    data.order = await Session.countDocuments();
    const session = await Session.create(data);
    revalidateContent();
    return NextResponse.json({ success: true, data: session });
  } catch (err) {
    return handleValidationError(err);
  }
}

/** Bulk reorder: { order: [id, id, ...] } */
export async function PATCH(request) {
  const { error } = await requireAdmin(request);
  if (error) return error;
  const blocked = previewModeBlock();
  if (blocked) return blocked;
  try {
    await connectToDb();
    const { order } = await request.json();
    const ids = (Array.isArray(order) ? order : []).filter((id) => isId(id));
    await Promise.all(ids.map((id, i) => Session.updateOne({ _id: id }, { $set: { order: i } })));
    revalidateContent();
    return NextResponse.json({ success: true });
  } catch (err) {
    return handleValidationError(err);
  }
}
