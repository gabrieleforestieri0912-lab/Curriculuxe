import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import CvDocument from "@/components/CvDocument";
import PublicCvActions from "@/components/PublicCvActions";
import { supabase } from "@/lib/supabase/client";
import { EDITABLE_CV_FIELDS, toCvDoc } from "@/lib/cvDoc";

// Sempre dal DB: un link revocato deve smettere di funzionare subito.
export const dynamic = "force-dynamic";

const SLUG = /^[A-Za-z0-9_-]{16}$/;

async function loadPublicCv(slug: string) {
  if (!SLUG.test(slug)) return null;
  // Solo i campi di contenuto: mai userId, analisi, storico o candidature.
  const { data } = await supabase
    .from("cvs")
    .select(EDITABLE_CV_FIELDS.join(","))
    .eq("publicSlug", slug)
    .eq("isPublic", true)
    .maybeSingle();
  return data ? toCvDoc(data as unknown as Record<string, unknown>) : null;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const doc = await loadPublicCv((await params).slug);
  return {
    title: doc?.personalInfo.name ? `CV di ${doc.personalInfo.name}` : "Curriculum",
    // Dati personali: mai indicizzati dai motori di ricerca.
    robots: { index: false, follow: false, nocache: true },
  };
}

export default async function PublicCvPage({ params }: { params: Promise<{ slug: string }> }) {
  const doc = await loadPublicCv((await params).slug);
  if (!doc) notFound();

  return (
    <main id="main-content" className="min-h-screen bg-zinc-100 py-8 px-4">
      <div className="max-w-[794px] mx-auto">
        <div className="flex justify-end mb-4">
          <PublicCvActions doc={doc} />
        </div>
        <div className="shadow-xl">
          <CvDocument doc={doc} />
        </div>
        <p className="text-center text-xs text-zinc-500 mt-6">
          Creato con{" "}
          <Link href="/" className="underline hover:text-zinc-700">
            Curriculuxe
          </Link>
        </p>
      </div>
    </main>
  );
}
