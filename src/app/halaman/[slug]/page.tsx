import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExpandableText } from "../../../components/ExpandableText";
import { PageShell } from "../../../components/PageShell";
import { createClient } from "../../../lib/supabase/server";

export const dynamic = "force-dynamic";

export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata> {
  const {slug}=await params;
  const supabase=await createClient();
  const {data}=await supabase.from("pages").select("title").eq("slug",slug).eq("status","published").maybeSingle();
  return {title:data?.title||"Halaman"};
}

export default async function ContentPage({params}:{params:Promise<{slug:string}>}) {
  const {slug}=await params;
  const supabase=await createClient();
  const {data}=await supabase.from("pages").select("title,content").eq("slug",slug).eq("status","published").maybeSingle();
  if(!data)notFound();
  return <PageShell title={data.title} description="Informasi resmi SD Negeri Pangkalan." breadcrumb={data.title} pageKey={`halaman-${slug}`}>
    <article className="content-card"><ExpandableText className="preserve-lines" text={data.content}/></article>
  </PageShell>;
}
