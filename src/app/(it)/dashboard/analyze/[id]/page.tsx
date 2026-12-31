/* eslint-disable react-hooks/error-boundaries */
import Analyze from "@/components/Analyze";
import { supabase } from "@/lib/supabase/client";
import { verifyUserToken } from "@/lib/auth";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";

export default async function DashboardAnalyzeHistoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  try {
    const { id } = await params;
    const user = verifyUserToken((await cookies()).get("user")?.value || "");
    if (!user?.id) return notFound();

    const { data: doc, error } = await supabase
      .from("analyses")
      .select("*")
      .eq("id", id)
      .eq("userId", user.id)
      .single();

    if (error || !doc) {
      return notFound();
    }

    const safeData = JSON.parse(JSON.stringify(doc.data));

    return <Analyze initialResult={safeData} embedded />;
  } catch (error) {
    console.error("Error fetching analysis", error);
    return notFound();
  }
}
