"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "../lib/supabase/browser";
import { LocalImageField } from "./LocalImageField";
import { ThemeToggle } from "./ThemeToggle";

type Row = Record<string, unknown> & { id: number };
type AlbumOption = { id: number; title: string };

async function uploadImage(supabase: ReturnType<typeof createClient>, file: File, folder: string) {
  const extensions: Record<string,string> = {
    "image/jpeg":"jpg",
    "image/png":"png",
    "image/webp":"webp",
  };
  const extension=extensions[file.type];
  if(!extension)return {url:null,error:"Format gambar harus JPG, PNG, atau WebP."};
  if(file.size>5*1024*1024)return {url:null,error:"Ukuran gambar maksimal 5 MB."};

  const path=`${folder}/${Date.now()}-${crypto.randomUUID()}.${extension}`;
  const {error}=await supabase.storage.from("school-media").upload(path,file,{upsert:false,contentType:file.type});
  if(error)return {url:null,error:error.message};
  return {url:supabase.storage.from("school-media").getPublicUrl(path).data.publicUrl,error:null};
}

const moduleConfig: Record<string, {
  title: string;
  description?: string;
  table: string;
  fields: Array<{ name: string; label: string; type?: "text"|"textarea"|"select"|"album"|"date"|"datetime"|"number"|"url"|"image"; options?: string[] }>;
  order?: string;
}> = {
  pengumuman: {
    title: "Pengumuman",
    table: "announcements",
    fields: [
      {name:"title",label:"Judul"},
      {name:"content",label:"Isi",type:"textarea"},
      {name:"status",label:"Status",type:"select",options:["draft","published"]},
      {name:"published_at",label:"Waktu Terbit",type:"datetime"},
    ],
  },
  agenda: {
    title: "Agenda",
    table: "events",
    fields: [
      {name:"title",label:"Nama Kegiatan"},
      {name:"description",label:"Deskripsi",type:"textarea"},
      {name:"starts_at",label:"Mulai",type:"datetime"},
      {name:"ends_at",label:"Selesai",type:"datetime"},
      {name:"status",label:"Status",type:"select",options:["draft","published"]},
    ],
  },
  galeri: {
    title: "Album Galeri",
    description: "Buat album terlebih dahulu, lalu tambahkan foto melalui menu Foto dalam Album.",
    table: "gallery_albums",
    fields: [
      {name:"title",label:"Nama Album"},
      {name:"slug",label:"Slug"},
      {name:"description",label:"Deskripsi",type:"textarea"},
      {name:"status",label:"Status",type:"select",options:["draft","published"]},
    ],
  },
  foto: {
    title: "Foto dalam Album",
    description: "Pilih album tujuan, unggah satu foto dari komputer, lalu isi keterangan dan urutan tampil. Ulangi untuk menambahkan foto lain ke album yang sama.",
    table: "gallery_photos",
    fields: [
      {name:"album_id",label:"Album tujuan",type:"album"},
      {name:"image_url",label:"Pilih foto",type:"image"},
      {name:"caption",label:"Keterangan foto"},
      {name:"sort_order",label:"Urutan tampil",type:"number"},
    ],
    order:"sort_order",
  },
  fasilitas: {
    title: "Fasilitas",
    table: "facilities",
    fields: [
      {name:"name",label:"Nama Fasilitas"},
      {name:"description",label:"Deskripsi",type:"textarea"},
      {name:"condition",label:"Kondisi"},
      {name:"image_url",label:"Foto",type:"image"},
      {name:"sort_order",label:"Urutan",type:"number"},
      {name:"status",label:"Status",type:"select",options:["draft","published"]},
    ],
  },
  program: {
    title: "Program Pendidikan",
    table: "programs",
    fields: [
      {name:"name",label:"Nama Program"},
      {name:"description",label:"Deskripsi",type:"textarea"},
      {name:"image_url",label:"Gambar",type:"image"},
      {name:"sort_order",label:"Urutan",type:"number"},
      {name:"status",label:"Status",type:"select",options:["draft","published"]},
    ],
  },
  ekstrakurikuler: {
    title: "Ekstrakurikuler",
    table: "extracurriculars",
    fields: [
      {name:"name",label:"Nama Ekstrakurikuler"},
      {name:"description",label:"Deskripsi",type:"textarea"},
      {name:"image_url",label:"Gambar",type:"image"},
      {name:"sort_order",label:"Urutan",type:"number"},
      {name:"status",label:"Status",type:"select",options:["draft","published"]},
    ],
  },
  guru: {
    title: "Guru dan Tenaga Kependidikan",
    table: "staff",
    fields: [
      {name:"name",label:"Nama"},
      {name:"position",label:"Jabatan"},
      {name:"photo_url",label:"Foto",type:"image"},
      {name:"approved_for_publication",label:"Disetujui Publikasi",type:"select",options:["true","false"]},
      {name:"sort_order",label:"Urutan",type:"number"},
    ],
  },
  halaman: {
    title: "Halaman Statis",
    table: "pages",
    fields: [
      {name:"slug",label:"Slug"},
      {name:"title",label:"Judul"},
      {name:"content",label:"Konten",type:"textarea"},
      {name:"status",label:"Status",type:"select",options:["draft","published"]},
    ],
  },
  kategori: {
    title: "Kategori Berita",
    table: "categories",
    fields: [
      {name:"name",label:"Nama Kategori"},
      {name:"slug",label:"Slug"},
    ],
    order: "name",
  },
};

export function AdminDashboard() {
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();
  const [active, setActive] = useState("ringkasan");
  const [role, setRole] = useState("");
  const [counts, setCounts] = useState({ news:0, announcements:0, events:0, photos:0, staff:0 });
  const [activity, setActivity] = useState<Array<{title:string;type:string;updatedAt:string}>>([]);

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      if (!data.session) {
        router.replace("/admin/login");
        return;
      }
      const { data: profile, error: profileError } = await supabase
        .from("app_users")
        .select("role,display_name")
        .eq("id", data.session.user.id)
        .maybeSingle();
      setRole(
        profile
          ? `${profile.display_name || data.session.user.email} — ${profile.role}`
          : profileError
            ? `Gagal membaca peran: ${profileError.message}`
            : "Akun belum memiliki peran",
      );
      await Promise.all([loadCounts(), loadActivity()]);
    });
  }, [router, supabase]);

  async function loadCounts() {
    const [news, announcements, events, photos, staff] = await Promise.all([
      supabase.from("news").select("id",{count:"exact",head:true}),
      supabase.from("announcements").select("id",{count:"exact",head:true}),
      supabase.from("events").select("id",{count:"exact",head:true}),
      supabase.from("gallery_photos").select("id",{count:"exact",head:true}),
      supabase.from("staff").select("id",{count:"exact",head:true}),
    ]);
    setCounts({
      news:news.count ?? 0, announcements:announcements.count ?? 0,
      events:events.count ?? 0, photos:photos.count ?? 0, staff:staff.count ?? 0,
    });
  }

  async function loadActivity() {
    const [news, announcements, events] = await Promise.all([
      supabase.from("news").select("title,updated_at").order("updated_at",{ascending:false}).limit(3),
      supabase.from("announcements").select("title,updated_at").order("updated_at",{ascending:false}).limit(3),
      supabase.from("events").select("title,updated_at").order("updated_at",{ascending:false}).limit(3),
    ]);
    setActivity([
      ...(news.data ?? []).map((item) => ({title:item.title,type:"Berita",updatedAt:item.updated_at})),
      ...(announcements.data ?? []).map((item) => ({title:item.title,type:"Pengumuman",updatedAt:item.updated_at})),
      ...(events.data ?? []).map((item) => ({title:item.title,type:"Agenda",updatedAt:item.updated_at})),
    ].sort((a,b)=>new Date(b.updatedAt).getTime()-new Date(a.updatedAt).getTime()).slice(0,6));
  }

  async function logout() {
    await supabase.auth.signOut();
    router.replace("/admin/login");
  }

  const menu = [
    ["ringkasan","Ringkasan"],["berita","Berita"],["pengumuman","Pengumuman"],["agenda","Agenda"],
    ["galeri","Album Galeri"],["profil","Profil Sekolah"],["fasilitas","Fasilitas"],["program","Program"],["ekstrakurikuler","Ekstrakurikuler"],
    ["guru","Guru & Tendik"],["foto","Foto dalam Album"],["kategori","Kategori Berita"],["ppdb","SPMB"],["halaman","Halaman"],["hero","Foto Hero Halaman"],["akun","Akun Admin"],["pengaturan","Pengaturan"],
  ] as const;

  return (
    <main className="dashboard">
      <aside className="dashboard-sidebar">
        <div className="admin-brand"><span className="admin-brand-mark">✦</span><span><strong>SD PANGKALAN</strong><small>ADMINISTRATOR</small></span></div>
        <p className="admin-nav-caption">OVERVIEW</p>
        <nav aria-label="Menu dashboard">
          {menu.slice(0,1).map(([id,label]) => <button type="button" className={active===id?"active":""} key={id} onClick={()=>setActive(id)}><span className="admin-nav-icon">▦</span>{label}</button>)}
        </nav>
        <p className="admin-nav-caption">MANAJEMEN KONTEN</p>
        <nav aria-label="Manajemen konten">
          {menu.slice(1,11).map(([id,label]) => <button type="button" className={active===id?"active":""} key={id} onClick={()=>setActive(id)}><span className="admin-nav-icon">{id==="berita"?"▤":id==="galeri"||id==="foto"?"▧":id==="agenda"?"◷":"◇"}</span>{label}</button>)}
        </nav>
        <p className="admin-nav-caption">PENGATURAN</p>
        <nav aria-label="Pengaturan">
          {menu.slice(11).map(([id,label]) => <button type="button" className={active===id?"active":""} key={id} onClick={()=>setActive(id)}><span className="admin-nav-icon">⚙</span>{label}</button>)}
          <button type="button" onClick={logout}><span className="admin-nav-icon">↪</span>Keluar</button>
        </nav>
        <div className="admin-user"><span>{(role.split(" ")[0]||"A").slice(0,1).toUpperCase()}</span><div><strong>{role.split(" — ")[0]||"Administrator"}</strong><small>{role.split(" — ")[1]||"Admin"}</small></div></div>
      </aside>
      <section className="dashboard-main">
        <header className="dashboard-topbar">
          <label className="admin-search"><span>⌕</span><input aria-label="Cari menu dashboard" placeholder="Cari menu..." onChange={(event)=>{const found=menu.find(([,label])=>label.toLowerCase().includes(event.target.value.toLowerCase()));if(found&&event.target.value)setActive(found[0]);}}/></label>
          <div className="admin-top-actions"><ThemeToggle/><Link className="button button-primary" href="/" title="Buka website">Lihat Website ↗</Link><span className="admin-avatar">{(role.split(" ")[0]||"A").slice(0,1).toUpperCase()}</span></div>
        </header>
        <div className="dashboard-content">
          <div key={active} className="admin-panel-transition">
            {active === "ringkasan" && <Summary counts={counts} activity={activity} role={role} />}
            {active === "berita" && <NewsManager supabase={supabase} />}
            {["pengumuman","agenda","galeri","foto","kategori","fasilitas","program","ekstrakurikuler","guru","halaman"].includes(active) && (
              <GenericManager supabase={supabase} config={moduleConfig[active]} />
            )}
            {active === "profil" && <ProfileManager supabase={supabase} />}
            {active === "ppdb" && <SettingManager supabase={supabase} settingKey="ppdb" title="Informasi SPMB" />}
            {active === "hero" && <PageHeroManager supabase={supabase} />}
            {active === "pengaturan" && <SettingManager supabase={supabase} settingKey="website" title="Pengaturan Website" />}
            {active === "akun" && <AccountManager supabase={supabase} />}
          </div>
        </div>
      </section>
    </main>
  );
}

function Summary({
  counts,
  activity,
  role,
}:{
  counts:{news:number;announcements:number;events:number;photos:number;staff:number};
  activity:Array<{title:string;type:string;updatedAt:string}>;
  role:string;
}) {
  const cards=[
    ["Berita",counts.news,"▤"],
    ["Pengumuman",counts.announcements,"◉"],
    ["Agenda",counts.events,"◷"],
    ["Foto Galeri",counts.photos,"▧"],
  ] as const;
  const total=cards.reduce((sum,[,count])=>sum+count,0);
  return (
    <div className="admin-overview">
      <section className="admin-welcome">
        <div><p>SD NEGERI PANGKALAN · PANEL ADMIN</p><h2>Selamat datang, {role.split(" — ")[0]||"Administrator"}</h2><span>Kelola informasi sekolah dan pantau konten terbaru dari satu tempat.</span></div>
        <button className="admin-new-button" type="button" onClick={()=>document.querySelector<HTMLButtonElement>('[aria-label="Manajemen konten"] button')?.click()}>Kelola Konten <span>→</span></button>
        <div className="admin-welcome-stats">
          {cards.map(([label,count,icon])=><div key={label}><span className="welcome-stat-icon">{icon}</span><small>{label}</small><strong>{count}</strong><em>data tersimpan</em></div>)}
        </div>
      </section>
      <div className="admin-widget-grid">
        <section className="admin-widget recent-widget">
          <div className="admin-widget-heading"><div><h3>Konten Terbaru</h3><p>Perubahan terbaru di website</p></div><span className="live-dot">Live</span></div>
          {activity.length ? <ul className="activity-list">{activity.map((item,index)=><li key={`${item.type}-${item.title}-${index}`}><span className={`activity-icon activity-${item.type}`}>{item.type==="Berita"?"▤":item.type==="Agenda"?"◷":"◉"}</span><div><strong>{item.title}</strong><small>{item.type}</small></div><time>{new Date(item.updatedAt).toLocaleDateString("id-ID",{day:"numeric",month:"short"})}</time></li>)}</ul> : <div className="admin-empty">Belum ada konten. Tambahkan berita atau pengumuman untuk memulai.</div>}
        </section>
        <section className="admin-widget">
          <div className="admin-widget-heading"><div><h3>Ringkasan Konten</h3><p>Jumlah data yang tersimpan</p></div></div>
          <div className="content-bars">
            {[...cards,["Guru & Tendik",counts.staff,"♙"] as const].map(([label,count])=><div className="content-bar-row" key={label}><div><span>{label}</span><strong>{count}</strong></div><div className="content-bar-track"><span style={{width:`${total?Math.max(count/total*100,3):0}%`}}/></div></div>)}
          </div>
          <p className="admin-hint">Data pada ringkasan mengikuti isi database Supabase.</p>
        </section>
      </div>
    </div>
  );
}

function NewsManager({supabase}:{supabase:ReturnType<typeof createClient>}) {
  const [rows,setRows] = useState<Row[]>([]);
  const [editing,setEditing] = useState<Row|null>(null);
  const [message,setMessage] = useState("");

  useEffect(()=>{load()},[]);
  async function load() {
    const {data,error} = await supabase.from("news").select("*").order("updated_at",{ascending:false}).limit(100);
    if (error) {setMessage(error.message);return;}
    setRows((data ?? []) as Row[]);
  }

  async function save(event:React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement=event.currentTarget;
    const form=new FormData(formElement);
    const status=String(form.get("status"));
    const title=String(form.get("title")).trim();
    const slug=String(form.get("slug")).trim().toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
    let imageUrl=String(form.get("existing_image") || "") || null;
    const file=form.get("image") as File;
    if (file?.size) {
      const upload=await uploadImage(supabase,file,"news");
      if(upload.error){setMessage(upload.error);return;}
      imageUrl=upload.url;
    }
    const payload={
      title,slug,
      excerpt:String(form.get("excerpt")).trim(),
      content:String(form.get("content")).trim(),
      status,image_url:imageUrl,
      published_at:status==="published"?new Date().toISOString():null,
    };
    const result=editing
      ? await supabase.from("news").update(payload).eq("id",editing.id)
      : await supabase.from("news").insert(payload);
    if(result.error){setMessage(result.error.message);return;}
    setMessage(editing?"Berita berhasil diperbarui.":"Berita berhasil dipublikasikan/draf.");
    setEditing(null);formElement.reset();await load();
  }

  async function remove(id:number) {
    if(!confirm("Hapus berita ini?"))return;
    const {error}=await supabase.from("news").delete().eq("id",id);
    if(error){setMessage(error.message);return;}
    await load();
  }

  return (
    <section>
      <div className="content-card">
        <h3>{editing?"Ubah Berita":"Tambah Berita"}</h3>
        <form key={`news-${editing?.id??"new"}`} className="contact-form" onSubmit={save}>
          <input type="hidden" name="existing_image" value={typeof editing?.image_url==="string"?editing.image_url:""} />
          <label>Judul<input name="title" defaultValue={String(editing?.title??"")} key={`t-${editing?.id??"n"}`} required /></label>
          <label>Slug<input name="slug" defaultValue={String(editing?.slug??"")} key={`s-${editing?.id??"n"}`} required /></label>
          <label>Ringkasan<textarea name="excerpt" defaultValue={String(editing?.excerpt??"")} key={`e-${editing?.id??"n"}`} required /></label>
          <label>Isi Berita<textarea name="content" defaultValue={String(editing?.content??"")} key={`c-${editing?.id??"n"}`} required /></label>
          <LocalImageField name="image" label="Foto berita" currentUrl={typeof editing?.image_url==="string"?editing.image_url:null}/>
          <label>Status<select name="status" defaultValue={String(editing?.status??"draft")} key={`st-${editing?.id??"n"}`}><option value="draft">Draf</option><option value="published">Terbitkan</option></select></label>
          <div><button className="button button-primary" type="submit">Simpan</button> <button className="button button-outline" type="button" onClick={()=>setEditing(null)}>Reset</button></div>
          {message&&<p>{message}</p>}
        </form>
      </div>
      <table className="admin-table" style={{marginTop:22}}><thead><tr><th>Judul</th><th>Status</th><th>Aksi</th></tr></thead><tbody>
        {rows.map(row=><tr key={row.id}><td>{String(row.title)}</td><td>{String(row.status)}</td><td><button className="button button-outline" type="button" onClick={()=>setEditing(row)}>Ubah</button> <button className="button button-outline" type="button" onClick={()=>remove(row.id)}>Hapus</button></td></tr>)}
      </tbody></table>
    </section>
  );
}

function GenericManager({supabase,config}:{supabase:ReturnType<typeof createClient>;config:{title:string;description?:string;table:string;order?:string;fields:Array<{name:string;label:string;type?:string;options?:string[]}>}}) {
  const [rows,setRows]=useState<Row[]>([]);
  const [editing,setEditing]=useState<Row|null>(null);
  const [message,setMessage]=useState("");
  const [albumOptions,setAlbumOptions]=useState<AlbumOption[]>([]);
  useEffect(()=>{load()},[config.table]);
  async function load() {
    const {data,error}=await supabase.from(config.table).select("*").order(config.order??"updated_at",{ascending:config.order==="name"||config.order==="sort_order"}).limit(100);
    if(error){setMessage(error.message);return;}
    setRows((data??[]) as Row[]);
    if(config.table==="gallery_photos") {
      const {data:albums,error:albumsError}=await supabase.from("gallery_albums").select("id,title").order("title");
      if(albumsError){setMessage(`Gagal memuat daftar album: ${albumsError.message}`);return;}
      setAlbumOptions((albums??[]) as AlbumOption[]);
    } else {
      setAlbumOptions([]);
    }
  }
  async function save(event:React.FormEvent<HTMLFormElement>) {
    event.preventDefault();const formElement=event.currentTarget;const form=new FormData(formElement);const payload:Record<string,unknown>={};
    for (const field of config.fields) {
      let value=form.get(field.name);
      if(field.name==="approved_for_publication") payload[field.name]=value==="true";
      else if(field.type==="number") payload[field.name]=value?Number(value):null;
      else if(field.type==="datetime") payload[field.name]=value?new Date(String(value)).toISOString():null;
      else if(field.type==="album") {
        const albumId=Number(value);
        if(!value||!albumOptions.some((album)=>album.id===albumId)){
          setMessage("Pilih album tujuan terlebih dahulu. Jika belum ada, buat album melalui menu Album Galeri.");
          return;
        }
        payload[field.name]=albumId;
      }
      else if(field.type==="image") {
        const file=value as File;
        if(file?.size) {
          const upload=await uploadImage(supabase,file,config.table);
          if(upload.error){setMessage(`${field.label}: ${upload.error}`);return;}
          payload[field.name]=upload.url;
        } else {
          const existing=form.get(`existing_${field.name}`);
          if(config.table==="gallery_photos"&&!existing){
            setMessage("Pilih foto dari komputer terlebih dahulu.");
            return;
          }
          if(existing)payload[field.name]=String(existing);
        }
      }
      else payload[field.name]=String(value??"");
    }
    if(config.table==="news" && typeof payload.status==="string") payload.published_at=payload.status==="published"?new Date().toISOString():null;
    const result=editing
      ? await supabase.from(config.table).update(payload).eq("id",editing.id)
      : await supabase.from(config.table).insert(payload);
    if(result.error){setMessage(result.error.message);return;}
    setMessage("Data berhasil disimpan.");setEditing(null);formElement.reset();await load();
  }
  async function remove(id:number) {
    if(!confirm(`Hapus ${config.title}?`))return;
    const {error}=await supabase.from(config.table).delete().eq("id",id);
    if(error){setMessage(error.message);return;}
    await load();
  }
  return (
    <section>
      <div className="content-card">
        <h3>{editing?`Ubah ${config.title}`:`Tambah ${config.title}`}</h3>
        {config.description&&<p className="admin-module-description">{config.description}</p>}
        <form key={`${config.table}-${editing?.id??"new"}`} className="contact-form" onSubmit={save}>
          {config.fields.map(field=>{
            const value=editing?editing[field.name]:undefined;
            if(field.type==="textarea")return <label key={field.name}>{field.label}<textarea name={field.name} defaultValue={value==null?"":String(value)} required={field.name==="title"||field.name==="name"} /></label>;
            if(field.type==="album")return <label key={field.name}>{field.label}<select name={field.name} defaultValue={value==null?"":String(value)} required><option value="" disabled>{albumOptions.length?"Pilih album":"Buat album terlebih dahulu"}</option>{albumOptions.map((album)=><option value={album.id} key={album.id}>{album.title}</option>)}</select>{albumOptions.length===0&&<small>Belum ada album. Buat album di menu Album Galeri terlebih dahulu.</small>}</label>;
            if(field.type==="select")return <label key={field.name}>{field.label}<select name={field.name} defaultValue={typeof value==="boolean"?String(value):String(value??field.options?.[0]??"")}>{field.options?.map(option=><option value={option} key={option}>{option}</option>)}</select></label>;
            if(field.type==="image")return <div key={field.name}><LocalImageField name={field.name} label={field.label} currentUrl={typeof value==="string"?value:null}/><input type="hidden" name={`existing_${field.name}`} value={value==null?"":String(value)}/></div>;
            const inputValue=field.type==="datetime"&&value?new Date(String(value)).toISOString().slice(0,16):value==null?"":String(value);
            return <label key={field.name}>{field.label}<input name={field.name} type={field.type==="datetime"?"datetime-local":field.type==="date"?"date":field.type==="number"?"number":field.type==="url"?"url":"text"} defaultValue={inputValue} required={field.name==="title"||field.name==="name"||field.name==="slug"||field.name==="album_id"||field.name==="image_url"} /></label>;
          })}
          <div><button className="button button-primary" type="submit">Simpan</button> <button className="button button-outline" type="button" onClick={()=>setEditing(null)}>Reset</button></div>
          {message&&<p>{message}</p>}
        </form>
      </div>
      <table className="admin-table" style={{marginTop:22}}><thead><tr><th>{config.table==="gallery_photos"?"Keterangan Foto":"Nama/Judul"}</th><th>{config.table==="gallery_photos"?"Album":"Status"}</th><th>Aksi</th></tr></thead><tbody>
        {rows.map(row=>{
          const isGalleryPhoto=config.table==="gallery_photos";
          const name=String(isGalleryPhoto?row.caption||`Foto ${row.id}`:row.title??row.name??row.slug??"-");
          const detail=isGalleryPhoto
            ? albumOptions.find((album)=>album.id===Number(row.album_id))?.title??`Album #${row.album_id}`
            : String(row.status??(row.approved_for_publication?"disetujui":"belum disetujui"));
          return <tr key={row.id}><td>{isGalleryPhoto&&typeof row.image_url==="string"&&<img className="admin-gallery-thumbnail" src={row.image_url} alt=""/>}{name}</td><td>{detail}</td><td><button className="button button-outline" type="button" onClick={()=>setEditing(row)}>Ubah</button> <button className="button button-outline" type="button" onClick={()=>remove(row.id)}>Hapus</button></td></tr>;
        })}
      </tbody></table>
    </section>
  );
}

function ProfileManager({supabase}:{supabase:ReturnType<typeof createClient>}) {
  const [message,setMessage]=useState("");
  const [profile,setProfile]=useState<Row|null>(null);
  useEffect(()=>{supabase.from("school_profile").select("*").eq("id",1).maybeSingle().then(({data})=>setProfile(data as Row|null));},[supabase]);
  async function save(event:React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form=new FormData(event.currentTarget);
    const payload=Object.fromEntries([...form.entries()].filter(([key])=>key!=="logo_file"&&key!=="existing_logo_url").map(([key,value])=>[key,String(value)])) as Record<string,string>;
    const logoFile=form.get("logo_file") as File;
    if(logoFile?.size) {
      const upload=await uploadImage(supabase,logoFile,"school");
      if(upload.error){setMessage(upload.error);return;}
      payload.logo_url=upload.url||"";
    } else {
      payload.logo_url=String(form.get("existing_logo_url")||"");
    }
    const {error}=await supabase.from("school_profile").update(payload).eq("id",1);
    setMessage(error?error.message:"Profil sekolah berhasil disimpan.");
    if(!error)setProfile((current)=>current?{...current,...payload}:null);
  }
  return (
    <div className="content-card">
      <h3>Profil Sekolah</h3>
      <form key={String(profile?.updated_at??"loading")} className="contact-form" onSubmit={save}>
        {[
          ["name","Nama Sekolah"],["district","Kecamatan"],["regency","Kabupaten"],["province","Provinsi"],
          ["address","Alamat Lengkap"],["phone","Nomor Telepon"],["email","Email"],["npsn","NPSN"],
          ["principal_name","Nama Kepala Sekolah"],
        ].map(([key,label])=> <label key={key}>{label}<input name={key} defaultValue={String(profile?.[key]??"")} /></label>)}
        <input type="hidden" name="existing_logo_url" value={String(profile?.logo_url??"")}/>
        <LocalImageField name="logo_file" label="Logo Sekolah" currentUrl={typeof profile?.logo_url==="string"?profile.logo_url:null}/>
        <label>Visi<textarea name="vision" defaultValue={String(profile?.vision??"")} /></label>
        <label>Misi<textarea name="mission" defaultValue={String(profile?.mission??"")} /></label>
        <label>Sejarah<textarea name="history" defaultValue={String(profile?.history??"")} /></label>
        <button className="button button-primary" type="submit">Simpan Profil</button>
        {message&&<p>{message}</p>}
      </form>
    </div>
  );
}

function SettingManager({supabase,settingKey,title}:{supabase:ReturnType<typeof createClient>;settingKey:string;title:string}) {
  const [value,setValue]=useState<Record<string,string>>({});
  const [message,setMessage]=useState("");
  useEffect(()=>{supabase.from("settings").select("value").eq("key",settingKey).maybeSingle().then(({data})=>{
    if(data?.value && typeof data.value==="object")setValue(data.value as Record<string,string>);
  });},[supabase,settingKey]);
  async function save(event:React.FormEvent<HTMLFormElement>) {
    event.preventDefault();const form=new FormData(event.currentTarget);
    const next=Object.fromEntries([...form.entries()].filter(([key])=>key!=="hero_image_file"&&key!=="existing_hero_image_url").map(([key,val])=>[key,String(val)])) as Record<string,string>;
    const heroFile=form.get("hero_image_file") as File;
    if(heroFile?.size){
      const upload=await uploadImage(supabase,heroFile,"website");
      if(upload.error){setMessage(upload.error);return;}
      next.hero_image_url=upload.url||"";
    } else {
      next.hero_image_url=String(form.get("existing_hero_image_url")||"");
    }
    const {error}=await supabase.from("settings").upsert({key:settingKey,value:next});
    setMessage(error?error.message:"Pengaturan berhasil disimpan.");
  }
  const fields=settingKey==="ppdb"
    ? [["status","Status SPMB"],["requirements","Persyaratan"],["schedule","Jadwal"],["procedure","Alur Pendaftaran"],["announcement","Pengumuman"]]
    : [["address","Alamat"],["phone","Telepon"],["email","Email"],["facebook","Facebook"],["instagram","Instagram"],["youtube","YouTube"],["hero_headline","Judul Hero"],["hero_description","Deskripsi Hero"],["student_count","Perkiraan Jumlah Siswa"],["map_latitude","Latitude Maps"],["map_longitude","Longitude Maps"]];
  return (
    <div className="content-card">
      <h3>{title}</h3>
      {settingKey==="website"&&<p className="admin-hint">Atur perkiraan jumlah siswa dan koordinat peta website di sini.</p>}
      <form key={`${settingKey}-${JSON.stringify(value)}`} className="contact-form" onSubmit={save}>
        {fields.map(([key,label])=>(
          <label key={key}>
            {label}
            {key==="status"&&settingKey==="ppdb"
              ? <select name={key} defaultValue={value[key]??"draft"}><option value="draft">Belum diumumkan</option><option value="published">Diumumkan</option></select>
              : key==="student_count"
                ? <input name={key} type="number" min="0" step="1" defaultValue={value[key]??""}/>
              : key==="map_latitude"||key==="map_longitude"
                ? <input name={key} type="number" step="any" min={key==="map_latitude"?-90:-180} max={key==="map_latitude"?90:180} placeholder={key==="map_latitude"?"Contoh:  -6.12345":"Contoh: 106.12345"} defaultValue={value[key]??""}/>
                : <textarea name={key} defaultValue={value[key]??""}/>
            }
          </label>
        ))}
        {settingKey==="website"&&<><input type="hidden" name="existing_hero_image_url" value={value.hero_image_url||""}/><LocalImageField name="hero_image_file" label="Foto Hero Website" currentUrl={value.hero_image_url}/></>}
        <button className="button button-primary" type="submit">Simpan Pengaturan</button>
        {message&&<p>{message}</p>}
      </form>
    </div>
  );
}

const heroPages=[
  ["tentang-kami","Tentang Kami"],
  ["akademik","Akademik"],
  ["fasilitas","Fasilitas"],
  ["ppdb","SPMB"],
  ["berita","Berita"],
  ["galeri","Galeri"],
  ["kontak","Kontak"],
] as const;

function PageHeroManager({supabase}:{supabase:ReturnType<typeof createClient>}) {
  const [pageKey,setPageKey]=useState<(typeof heroPages)[number][0]>("tentang-kami");
  const [heroes,setHeroes]=useState<Record<string,string>>({});
  const [message,setMessage]=useState("");
  const currentImage=heroes[pageKey]||"";

  useEffect(()=>{
    supabase.from("settings").select("value").eq("key","page_heroes").maybeSingle().then(({data,error})=>{
      if(error){setMessage(error.message);return;}
      if(data?.value&&typeof data.value==="object")setHeroes(data.value as Record<string,string>);
    });
  },[supabase]);

  async function save(event:React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form=new FormData(event.currentTarget);
    const file=form.get("hero_file") as File;
    let imageUrl=currentImage;
    if(file?.size) {
      const upload=await uploadImage(supabase,file,`page-heroes/${pageKey}`);
      if(upload.error){setMessage(upload.error);return;}
      imageUrl=upload.url||"";
    }

    const next={...heroes,[pageKey]:imageUrl};
    const {error}=await supabase.from("settings").upsert({key:"page_heroes",value:next});
    if(error){setMessage(error.message);return;}
    setHeroes(next);
    setMessage(`Foto hero ${heroPages.find(([key])=>key===pageKey)?.[1]} berhasil disimpan.`);
  }

  async function remove() {
    if(!currentImage)return;
    if(!confirm("Hapus foto hero untuk halaman ini?"))return;
    const next={...heroes};
    delete next[pageKey];
    const {error}=await supabase.from("settings").upsert({key:"page_heroes",value:next});
    if(error){setMessage(error.message);return;}
    setHeroes(next);
    setMessage("Foto hero halaman berhasil dihapus.");
  }

  return (
    <div className="content-card">
      <h3>Foto Hero per Halaman</h3>
      <p className="admin-hint">Pilih menu publik, unggah foto dari komputer, lalu simpan. Foto akan tampil pada banner bagian atas halaman tersebut.</p>
      <form className="contact-form" onSubmit={save}>
        <label htmlFor="hero-page">Menu Halaman</label>
        <select id="hero-page" value={pageKey} onChange={(event)=>setPageKey(event.target.value as (typeof heroPages)[number][0])}>
          {heroPages.map(([key,label])=><option value={key} key={key}>{label}</option>)}
        </select>
        <LocalImageField key={`${pageKey}-${currentImage}`} name="hero_file" label="Foto Hero" currentUrl={currentImage}/>
        <div>
          <button className="button button-primary" type="submit">Simpan Foto Hero</button>{" "}
          <button className="button button-outline" type="button" onClick={remove} disabled={!currentImage}>Hapus Foto</button>
        </div>
        {message&&<p>{message}</p>}
      </form>
    </div>
  );
}

function AccountManager({supabase}:{supabase:ReturnType<typeof createClient>}) {
  const [rows,setRows]=useState<Array<Record<string,unknown>>>([]);
  const [message,setMessage]=useState("");
  useEffect(()=>{load()},[supabase]);
  async function load() {
    const {data,error}=await supabase.from("app_users").select("*").order("display_name",{ascending:true});
    if(error)setMessage(error.message);else setRows((data??[]) as Array<Record<string,unknown>>);
  }
  async function updateRole(id:string,role:string) {
    const {error}=await supabase.from("app_users").update({role}).eq("id",id);
    setMessage(error?error.message:"Peran berhasil diperbarui.");await load();
  }
  async function remove(id:string) {
    if(!confirm("Hapus akses dashboard pengguna ini?"))return;
    const {error}=await supabase.from("app_users").delete().eq("id",id);
    setMessage(error?error.message:"Akses pengguna berhasil dihapus.");await load();
  }
  return <section><div className="status-note" style={{marginBottom:18}}>Pembuatan akun autentikasi dilakukan di Supabase Authentication. Modul ini mengatur peran dan akses tabel app_users.</div>{message&&<p>{message}</p>}<table className="admin-table"><thead><tr><th>Nama/ID</th><th>Peran</th><th>Aksi</th></tr></thead><tbody>{rows.map(row=><tr key={String(row.id)}><td>{String(row.display_name||row.id)}</td><td><select value={String(row.role)} onChange={event=>updateRole(String(row.id),event.target.value)}><option value="administrator">administrator</option><option value="editor">editor</option><option value="contributor">contributor</option></select></td><td><button className="button button-outline" type="button" onClick={()=>remove(String(row.id))}>Hapus akses</button></td></tr>)}</tbody></table></section>;
}
