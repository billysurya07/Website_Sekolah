import type { Metadata } from "next";
import { ExpandableText } from "../../components/ExpandableText";
import { Icon } from "../../components/Icon";
import { PageShell } from "../../components/PageShell";
import { createClient } from "../../lib/supabase/server";
export const metadata: Metadata = { title: "Akademik" };
export const dynamic = "force-dynamic";
export default async function AcademicPage() {
  const supabase = await createClient();
  const [{data:programs},{data:calendar}] = await Promise.all([
    supabase.from("programs").select("id,name,description,image_url").eq("status","published").order("sort_order"),
    supabase.from("pages").select("title,content").eq("slug","kalender-akademik").eq("status","published").maybeSingle(),
  ]);
  return <PageShell title="Akademik" description="Informasi kegiatan pembelajaran dan pengembangan karakter murid." breadcrumb="Akademik" pageKey="akademik">
    {programs?.length ? <div className="academic-program-grid">{programs.map((program)=><article className="content-card academic-program-card" id={`program-${program.id}`} key={program.id}>
      <div className="program-media">
        {program.image_url ? <img src={program.image_url} alt={program.name}/> : <div className="program-image-placeholder" aria-hidden="true"><Icon name="book"/></div>}
        <span className="program-category">Program</span>
      </div>
      <div className="program-body">
        <h3>{program.name}</h3>
        {program.description&&<ExpandableText className="academic-program-description" text={program.description} maxLength={120}/>}
      </div>
    </article>)}</div> : <div className="status-note"><Icon name="book"/>Informasi program akademik akan muncul di sini setelah diterbitkan melalui dashboard.</div>}
    {calendar&&<article className="content-card" style={{marginTop:22}}><h2><Icon name="calendar"/>{calendar.title}</h2><ExpandableText className="preserve-lines" text={calendar.content}/></article>}
  </PageShell>;
}
