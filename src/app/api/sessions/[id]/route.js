import { connectToDb } from "@/libs/connectToDb";
import { handleValidationError } from "@/libs/validationError";
import Session from "@/models/Sessions/SessionModel";
import { previewModeBlock, requireAdmin, isId } from "@/lib/server/auth";
import { revalidateContent } from "@/lib/server/revalidate";
import { sessionPayload } from "@/lib/server/sessions";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(request, { params }) {
  try {
    if (!isId(params.id)) return NextResponse.json({ error: "Not found" }, { status: 404 });
    await connectToDb();
    const data = await Session.findById(params.id).lean();
    if (!data) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ success: true, data });
  } catch (err) {
    return handleValidationError(err);
  }
}

export async function PUT(request, { params }) {
  const { error } = await requireAdmin(request);
  if (error) return error;
  const blocked = previewModeBlock();
  if (blocked) return blocked;
  try {
    await connectToDb();
    const session = await Session.findById(params.id);
    if (!session) return NextResponse.json({ error: "Not found" }, { status: 404 });
    const { data, errors } = sessionPayload(await request.json());
    if (errors.length) return NextResponse.json({ error: errors }, { status: 400 });
    data.slug = session.slug; // URLs stay stable
    session.set(data);
    await session.save();
    revalidateContent();
    return NextResponse.json({ success: true, data: session });
  } catch (err) {
    return handleValidationError(err);
  }
}

export async function DELETE(request, { params }) {
  const { error } = await requireAdmin(request);
  if (error) return error;
  const blocked = previewModeBlock();
  if (blocked) return blocked;
  try {
    await connectToDb();
    await Session.findByIdAndDelete(params.id);
    revalidateContent();
    return NextResponse.json({ success: true });
  } catch (err) {
    return handleValidationError(err);
  }
}
