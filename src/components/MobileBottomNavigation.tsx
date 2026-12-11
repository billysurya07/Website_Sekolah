"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "./Icon";

const tabs = [
  ["/", "Beranda", "home"],
  ["/tentang-kami", "Profil", "school"],
  ["/akademik", "Akademik", "book"],
  ["/galeri", "Galeri", "image"],
] as const;

const moreLinks = [
  ["/fasilitas", "Fasilitas", "building"],
  ["/berita", "Berita", "megaphone"],
  ["/ppdb", "SPMB", "file"],
  ["/kontak", "Kontak", "map-pin"],
] as const;

export function MobileBottomNavigation() {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const isCurrent = (href: string) =>
    pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
  const hasActiveMoreLink = moreLinks.some(([href]) => isCurrent(href));

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

  return <div className="mobile-navigation">
    <nav className="mobile-tab-bar" aria-label="Navigasi mobile">
      {tabs.map(([href,label,icon])=><Link key={href} className="mobile-tab" href={href} aria-current={isCurrent(href)?"page":undefined} onClick={()=>setMenuOpen(false)}><Icon name={icon}/><span>{label}</span></Link>)}
      <button className={`mobile-tab mobile-tab-more${hasActiveMoreLink?" active":""}`} type="button" aria-expanded={menuOpen} aria-controls="mobile-secondary-menu" onClick={()=>setMenuOpen(!menuOpen)}><Icon name="more"/><span>Menu</span></button>
    </nav>
    {menuOpen&&<button className="mobile-menu-backdrop" type="button" tabIndex={-1} aria-label="Tutup menu navigasi" onClick={()=>setMenuOpen(false)}/>}
    <nav id="mobile-secondary-menu" className="mobile-menu-sheet" aria-label="Menu lainnya" hidden={!menuOpen}>
      <div className="mobile-menu-heading">
        <strong>Menu lainnya</strong>
        <button type="button" aria-label="Tutup menu" onClick={()=>setMenuOpen(false)}>&times;</button>
      </div>
      <div className="mobile-menu-links">
        {moreLinks.map(([href,label,icon])=><Link key={href} href={href} aria-current={isCurrent(href)?"page":undefined} onClick={()=>setMenuOpen(false)}><Icon name={icon}/><span>{label}</span><Icon name="arrow-right"/></Link>)}
      </div>
    </nav>
  </div>;
}
