import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "../../../components/Header";
import { Footer } from "../../../components/Footer";
import { Icon } from "../../../components/Icon";
import { createClient } from "../../../lib/supabase/server";

export const dynamic = "force-dynamic";

export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata> {
  const {slug}=await params;
  const supabase=await createClient();
  const {data}=await supabase.from("news").select("title,excerpt").eq("slug",slug).eq("status","published").maybeSingle();
  return {title:data?.title||"Berita",description:data?.excerpt||"Berita SD Negeri Pangkalan"};
}

export default async function NewsDetailPage({params}:{params:Promise<{slug:string}>}) {
  const {slug}=await params;
  const supabase=await createClient();
  const {data:news}=await supabase.from("news").select("title,excerpt,content,image_url,published_at").eq("slug",slug).eq("status","published").maybeSingle();
  if(!news)notFound();

  return <>
    <Header/>
    <main>
      <article className="news-detail container">
        <Link className="news-back" href="/berita"><Icon name="arrow-right"/>Kembali ke Berita</Link>
        <h1><Icon name="megaphone"/>{news.title}</h1>
        {news.published_at&&<time dateTime={news.published_at}><Icon name="calendar"/>{new Date(news.published_at).toLocaleDateString("id-ID",{dateStyle:"long"})}</time>}
        {news.image_url&&<img className="news-detail-image" src={news.image_url} alt={news.title}/>}
        {news.excerpt&&<p className="news-detail-excerpt">{news.excerpt}</p>}
        <div className="news-detail-content preserve-lines">{news.content}</div>
      </article>
    </main>
    <Footer/>
  </>;
}
