import type { Metadata } from "next";
import { ExpandableText } from "../../components/ExpandableText";
import { Icon } from "../../components/Icon";
import { PageShell } from "../../components/PageShell";
import { createClient } from "../../lib/supabase/server";

export const metadata: Metadata = { title: "Tentang Kami" };
export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const supabase = await createClient();
  const [{data:profile},{data:staff}] = await Promise.all([
    supabase.from("school_profile").select("*").eq("id",1).maybeSingle(),
    supabase.from("staff").select("name,position,photo_url").eq("approved_for_publication",true).order("sort_order"),
  ]);
  return (
    <PageShell title="Profil Sekolah" description={`Mengenal identitas dan arah pendidikan ${profile?.name||"SD Negeri Pangkalan"} di Kecamatan ${profile?.district||"Parungkuda"}.`} breadcrumb="Tentang Kami" pageKey="tentang-kami">
      <div className="content-grid">
        <article className="content-main">
          <section className="about-info-card content-card" id="profil">
            <h2><Icon name="school"/>Identitas Sekolah</h2>
            <dl className="school-identity">
              <div><dt>Nama sekolah</dt><span>:</span><dd>{profile?.name||"SD Negeri Pangkalan"}</dd></div>
              <div><dt>Kecamatan</dt><span>:</span><dd>{profile?.district||"Parungkuda"}</dd></div>
              <div><dt>Kabupaten</dt><span>:</span><dd>{profile?.regency||"Sukabumi"}</dd></div>
              <div><dt>Provinsi</dt><span>:</span><dd>{profile?.province||"Jawa Barat"}</dd></div>
              <div><dt>Alamat</dt><span>:</span><dd>{profile?.address||"Kp Pangkalan RT 16/04 Desa Bakanajaya"}</dd></div>
              <div><dt>NPSN</dt><span>:</span><dd>{profile?.npsn||"20253924"}</dd></div>
              <div><dt>Kepala Sekolah</dt><span>:</span><dd>{profile?.principal_name||"Dewi Triana, S.Pd"}</dd></div>
            </dl>
          </section>
          <section className="about-info-card content-card">
            <h2><Icon name="target"/>Visi</h2>
            <ExpandableText className="preserve-lines" text={profile?.vision||"Terwujudnya murid yang beriman dan bertakwa kepada Tuhan Yang Maha Esa, bernalar kritis, kreatif, berkarakter dan kolaborasi melalui pembelajaran mendalam."}/>
          </section>
          <section className="about-info-card content-card">
            <h2><Icon name="check"/>Misi</h2>
            {profile?.mission?<ExpandableText className="preserve-lines" text={profile.mission}/>:<div className="status-note"><Icon name="check"/>Informasi misi belum ditambahkan.</div>}
          </section>
          {profile?.history&&<section className="about-info-card content-card" id="sejarah"><h2><Icon name="history"/>Sejarah Sekolah</h2><ExpandableText className="preserve-lines" text={profile.history}/></section>}
        </article>
        <aside className="sidebar">
          <div className="content-card"><h3><Icon name="school"/>Menu Tentang Kami</h3><a href="#profil"><Icon name="school"/>Profil Sekolah</a><a href="#sejarah"><Icon name="history"/>Sejarah Sekolah</a><a href="#guru"><Icon name="users"/>Guru dan Tenaga Kependidikan</a><a href="/fasilitas"><Icon name="building"/>Sarana dan Prasarana</a></div>
          {!profile?.history&&<div className="content-card" id="sejarah"><h3><Icon name="history"/>Sejarah Sekolah</h3><p>Informasi sejarah yang telah disahkan akan ditampilkan pada bagian ini.</p></div>}
        </aside>
      </div>
      <section className="staff-section" id="guru">
        <h2><Icon name="users"/>Guru dan Tenaga Kependidikan</h2>
        {staff?.length ? <div className="staff-grid">{staff.map((person)=><article className="person-placeholder" key={`${person.name}-${person.position}`}>{person.photo_url?<img className="staff-photo" src={person.photo_url} alt={person.name||"Tenaga kependidikan"}/>:<div className="avatar">♙</div>}<div><h3><Icon name="users"/>{person.name}</h3><p>{person.position}</p></div></article>)}</div>:<div className="status-note"><Icon name="users"/>Data guru dan tenaga kependidikan yang telah disetujui akan ditampilkan di sini.</div>}
      </section>
    </PageShell>
  );
}
