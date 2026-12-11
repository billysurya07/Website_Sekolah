import type { Metadata } from "next";
import Link from "next/link";
import { ExpandableText } from "../../components/ExpandableText";
import { Icon } from "../../components/Icon";
import { PageShell } from "../../components/PageShell";
import { createClient } from "../../lib/supabase/server";
export const metadata: Metadata = { title: "SPMB" };
export const dynamic = "force-dynamic";
export default async function SPMBPage() {
  const supabase=await createClient();
  const {data}=await supabase.from("settings").select("value").eq("key","ppdb").maybeSingle();
  const ppdb=data?.value&&typeof data.value==="object"?data.value as Record<string,string>:{};
  const active=ppdb.status==="published";
  return <PageShell title="Penerimaan Murid Baru" description="Informasi penerimaan calon peserta didik baru SD Negeri Pangkalan." breadcrumb="SPMB" pageKey="ppdb"><div className="content-grid"><article className="content-main">{active?<><div className="status-note"><Icon name="calendar"/>Informasi SPMB berikut dimuat dari pengumuman resmi sekolah.</div>{ppdb.schedule&&<><h2><Icon name="calendar"/>Jadwal</h2><ExpandableText className="preserve-lines" text={ppdb.schedule}/></>}{ppdb.requirements&&<><h2><Icon name="check"/>Persyaratan</h2><ExpandableText className="preserve-lines" text={ppdb.requirements}/></>}{ppdb.procedure&&<><h2><Icon name="arrow-right"/>Alur Pendaftaran</h2><ExpandableText className="preserve-lines" text={ppdb.procedure}/></>}{ppdb.announcement&&<><h2><Icon name="megaphone"/>Pengumuman</h2><ExpandableText className="preserve-lines" text={ppdb.announcement}/></>}</>:<div className="status-note"><Icon name="calendar"/><span><strong>SPMB belum diumumkan.</strong><br/>Jadwal, persyaratan, alur, dan pengumuman resmi akan ditampilkan setelah ditetapkan sekolah.</span></div>}</article><aside className="sidebar"><div className="content-card"><h3><Icon name="map-pin"/>{active?"Informasi Resmi":"Belum Ada Pendaftaran Aktif"}</h3><p>Untuk informasi lebih lanjut, hubungi sekolah melalui kanal resmi yang tersedia.</p><Link className="button button-primary" href="/kontak">Hubungi Sekolah <Icon name="arrow-right"/></Link></div></aside></div></PageShell>;
}
