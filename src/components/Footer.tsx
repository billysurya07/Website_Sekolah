import Link from "next/link";
import { Brand } from "./Brand";
import { Icon } from "./Icon";
import { createClient } from "../lib/supabase/server";

export async function Footer() {
  const supabase=await createClient();
  const [{data:profile},{data:settings}]=await Promise.all([
    supabase.from("school_profile").select("name,logo_url,address,district,regency,province,phone,email").eq("id",1).maybeSingle(),
    supabase.from("settings").select("value").eq("key","website").maybeSingle(),
  ]);
  const social=settings?.value&&typeof settings.value==="object"?settings.value as Record<string,string>:{};
  const schoolName=profile?.name||"SD Negeri Pangkalan";
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-about">
          <Brand schoolName={schoolName} logoUrl={profile?.logo_url}/>
          <p>{schoolName}, Kecamatan {profile?.district||"Parungkuda"}, Kabupaten {profile?.regency||"Sukabumi"}, {profile?.province||"Jawa Barat"}.</p>
        </div>
        <div className="footer-group">
          <h3><Icon name="arrow-right"/>Navigasi</h3>
          <nav className="footer-links" aria-label="Navigasi footer">
            <Link href="/tentang-kami"><Icon name="school"/>Tentang Kami</Link>
            <Link href="/akademik"><Icon name="book"/>Akademik</Link>
            <Link href="/fasilitas"><Icon name="building"/>Fasilitas</Link>
            <Link href="/berita"><Icon name="megaphone"/>Berita</Link>
          </nav>
        </div>
        <div className="footer-group">
          <h3><Icon name="file"/>Informasi</h3>
          <nav className="footer-links" aria-label="Informasi sekolah">
            <Link href="/ppdb"><Icon name="calendar"/>SPMB</Link>
            <Link href="/galeri"><Icon name="image"/>Galeri</Link>
            <Link href="/kontak"><Icon name="map-pin"/>Kontak</Link>
            {social.facebook&&<a href={social.facebook} target="_blank" rel="noreferrer"><Icon name="arrow-right"/>Facebook</a>}
            {social.instagram&&<a href={social.instagram} target="_blank" rel="noreferrer" aria-label="Instagram sekolah"><Icon name="instagram"/>Instagram</a>}
            {social.youtube&&<a href={social.youtube} target="_blank" rel="noreferrer" aria-label="YouTube sekolah"><Icon name="youtube"/>YouTube</a>}
          </nav>
        </div>
        <div className="footer-contact">
          <h3><Icon name="map-pin"/>Kontak Sekolah</h3>
          <p className="contact-detail"><Icon name="map-pin"/><strong>Alamat</strong><span>:</span><span>{profile?.address||social.address||`Kecamatan ${profile?.district||"Parungkuda"}, Kabupaten ${profile?.regency||"Sukabumi"}, ${profile?.province||"Jawa Barat"}`}</span></p>
          {(profile?.phone||social.phone)&&<p className="contact-detail"><Icon name="phone"/><strong>Telepon</strong><span>:</span><span>{profile?.phone||social.phone}</span></p>}
          {(profile?.email||social.email)&&<p className="contact-detail"><Icon name="mail"/><strong>Email</strong><span>:</span><span>{profile?.email||social.email}</span></p>}
        </div>
      </div>
      <div className="footer-bottom"><div className="container"><p>© {new Date().getFullYear()} {schoolName}</p><div className="footer-bottom-links"><Link href="/admin/login">Admin</Link><Link href="#">Privasi</Link></div></div></div>
    </footer>
  );
}
