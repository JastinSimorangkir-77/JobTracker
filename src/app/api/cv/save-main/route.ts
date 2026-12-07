import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const cvText = String(body.cvText || "").trim();
    const fullName = String(body.fullName || "").trim();
    const targetRole = String(body.targetRole || "").trim();
    const extractedSkills: string[] = Array.isArray(body.extractedSkills)
      ? body.extractedSkills.map((s: unknown) => String(s).trim()).filter(Boolean)
      : [];

    if (!cvText) {
      return NextResponse.json(
        { error: "Konten CV tidak boleh kosong." },
        { status: 400 }
      );
    }

    let savedToSupabase = false;
    if (isSupabaseConfigured()) {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        const payload: Record<string, unknown> = {
          user_id: user.id,
          cv_text: cvText,
          extracted_skills: extractedSkills,
        };
        if (fullName) payload.full_name = fullName;
        if (targetRole) payload.target_role = targetRole;

        const { error } = await supabase
          .from("profiles")
          .upsert(payload, { onConflict: "user_id" });

        if (!error) {
          savedToSupabase = true;
        }
      }
    }

    return NextResponse.json({ savedToSupabase });
  } catch (err) {
    console.error("Error saving main CV:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan CV Utama." },
      { status: 500 }
    );
  }
}
