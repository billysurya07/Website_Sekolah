import type { Metadata } from "next";
import { ExpandableText } from "../../components/ExpandableText";
import { GalleryCarousel } from "../../components/GalleryCarousel";
import { PageShell } from "../../components/PageShell";
import { createClient } from "../../lib/supabase/server";
export const metadata: Metadata = { title: "Galeri" };
export const dynamic = "force-dynamic";
export default async function GalleryPage() {
  const supabase=await createClient();
  const {data:albums}=await supabase.from("gallery_albums").select("id,title,description").eq("status","published").order("created_at",{ascending:false});
  const {data:photos}=await supabase.from("gallery_photos").select("id,album_id,image_url,caption,sort_order").order("sort_order");
  return (
    <PageShell title="Galeri Kegiatan" description="Dokumentasi kegiatan sekolah yang memiliki izin publikasi." breadcrumb="Galeri" pageKey="galeri">
      {albums?.length ? <div className="gallery-albums-grid">{albums.map((album)=><article key={album.id} className="gallery-album content-card"><h2>{album.title}</h2><ExpandableText text={album.description}/><GalleryCarousel albumTitle={album.title} photos={photos?.filter((photo)=>photo.album_id===album.id) ?? []}/></article>)}</div>:<div className="status-note">Album foto yang telah diterbitkan akan muncul di sini.</div>}
    </PageShell>
  );
}
