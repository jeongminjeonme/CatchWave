import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const supabase = await createClient();
  const body = await request.json();

  // 로그인 유저: 세션에서 email + user_id 자동 사용
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const email = user?.email ?? body.email;
  const userId = user?.id ?? null;
  const sourceButton = body.source_button ?? "pro_unlock";

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(
      { success: false, message: "유효한 이메일을 입력해주세요." },
      { status: 400 }
    );
  }

  const { error } = await supabase.from("email_leads").insert({
    email,
    user_id: userId,
    source_button: sourceButton,
  });

  if (error) {
    // UNIQUE 위반 = 이미 등록된 이메일
    if (error.code === "23505") {
      return NextResponse.json({
        success: true,
        message: "이미 등록된 이메일입니다. 출시 시 알려드리겠습니다!",
      });
    }
    return NextResponse.json(
      { success: false, message: "오류가 발생했습니다. 다시 시도해주세요." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    success: true,
    message: "등록되었습니다! Pro 출시 시 가장 먼저 알려드리겠습니다.",
  });
}
