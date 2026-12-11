import type { Metadata } from "next";
import Link from "next/link";
import { ExpandableText } from "../../components/ExpandableText";
import { Icon } from "../../components/Icon";
import { PageShell } from "../../components/PageShell";
import { createClient } from "../../lib/supabase/server";

export const metadata: Metadata = { title: "Berita" };
export const dynamic = "force-dynamic";

export default async function NewsPage() {
  const supabase = await createClient();
  const { data: news } = await supabase
    .from("news")
    .select("title,slug,excerpt,image_url,published_at")
    .eq("status", "published")
    .order("published_at", { ascending: false });

  return (
    <PageShell title="Berita dan Kegiatan" description="Informasi kegiatan sekolah yang dapat dipublikasikan." breadcrumb="Berita" pageKey="berita">
      {!news?.length ? (
        <div className="status-note"><Icon name="megaphone"/>Belum ada berita terverifikasi untuk ditampilkan.</div>
      ) : (
        <div className="news-grid">
          {news.map((item) => (
            <article className="news-card" key={item.slug}>
              {item.image_url && <img src={item.image_url} alt={item.title}/>}
              <div className="news-body">
                <h3><Link href={`/berita/${item.slug}`}><Icon name="megaphone"/>{item.title}</Link></h3>
                {item.published_at && <small><Icon name="calendar"/>{new Date(item.published_at).toLocaleDateString("id-ID")}</small>}
                <ExpandableText text={item.excerpt} />
                <Link href={`/berita/${item.slug}`}>Baca selengkapnya <Icon name="arrow-right"/></Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </PageShell>
  );
}
