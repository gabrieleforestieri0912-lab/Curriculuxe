/* eslint-disable react-hooks/error-boundaries */
import Analyze from "@/components/Analyze";
import { supabase } from "@/lib/supabase/client";
import { notFound } from "next/navigation";
import { getServerUser } from "@/lib/apiAuth";

export default async function DashboardAnalyzeHistoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  try {
    const { id } = await params;
    const user = await getServerUser();
    if (!user) return notFound();
    // Solo il proprietario: l'id nell'URL non basta per leggere un'analisi.
    const { data: doc, error } = await supabase
      .from("analyses")
      .select("data")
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
