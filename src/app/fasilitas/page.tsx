import type { Metadata } from "next";
import { ExpandableText } from "../../components/ExpandableText";
import { Icon } from "../../components/Icon";
import { PageShell } from "../../components/PageShell";
import { createClient } from "../../lib/supabase/server";
export const metadata: Metadata = { title: "Fasilitas" };
export const dynamic = "force-dynamic";
export default async function FacilitiesPage() {
  const supabase = await createClient();
  const {data:items} = await supabase.from("facilities").select("name,description,condition,image_url").eq("status","published").order("sort_order");
  return <PageShell title="Sarana dan Prasarana" description="Informasi fasilitas berdasarkan kondisi dan pengesahan sekolah." breadcrumb="Fasilitas" pageKey="fasilitas">
    {items?.length ? <div className="info-grid facilities-grid">{items.map((item) => <article className="content-card" key={item.name}>{item.image_url&&<img className="content-image" src={item.image_url} alt={item.name}/>}<h3><Icon name="building"/>{item.name}</h3><ExpandableText text={item.description}/>{item.condition&&<small>Kondisi: {item.condition}</small>}</article>)}</div> : <div className="status-note"><Icon name="building"/>Informasi fasilitas akan ditampilkan setelah admin menerbitkan data fasilitas yang telah diverifikasi.</div>}
  </PageShell>;
}
