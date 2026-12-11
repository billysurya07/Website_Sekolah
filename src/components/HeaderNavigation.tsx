"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "./Icon";

export function HeaderNavigation() {
  const pathname = usePathname();
  const navRef = useRef<HTMLElement | null>(null);
  const [openGroup, setOpenGroup] = useState<"profile" | "information" | null>(null);
  const isCurrent = (href: string) =>
    pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
  const profileIsCurrent = isCurrent("/tentang-kami") || isCurrent("/fasilitas");
  const informationIsCurrent = isCurrent("/berita") || isCurrent("/galeri");

  useEffect(() => {
    setOpenGroup(null);
  }, [pathname]);

  useEffect(() => {
    const closeIfOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !navRef.current?.contains(event.target)) {
        setOpenGroup(null);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenGroup(null);
    };
    document.addEventListener("pointerdown", closeIfOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeIfOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  return <nav ref={navRef} className="main-nav" aria-label="Navigasi utama">
    <Link href="/" aria-current={isCurrent("/")?"page":undefined}><Icon name="home"/><span>Beranda</span></Link>
    <div className="main-nav-group">
      <button className={`main-nav-trigger${profileIsCurrent?" active":""}`} type="button" aria-expanded={openGroup==="profile"} aria-controls="profile-nav-menu" onClick={()=>setOpenGroup(openGroup==="profile"?null:"profile")}>
        <span>Profil</span><span className="nav-chevron" aria-hidden="true"/>
      </button>
      <div id="profile-nav-menu" className="nav-dropdown-panel" hidden={openGroup!=="profile"}>
        <Link href="/tentang-kami" aria-current={isCurrent("/tentang-kami")?"page":undefined} onClick={()=>setOpenGroup(null)}>Tentang Kami</Link>
        <Link href="/fasilitas" aria-current={isCurrent("/fasilitas")?"page":undefined} onClick={()=>setOpenGroup(null)}>Fasilitas</Link>
      </div>
    </div>
    <Link href="/akademik" aria-current={isCurrent("/akademik")?"page":undefined}><Icon name="book"/><span>Akademik</span></Link>
    <Link href="/ppdb" aria-current={isCurrent("/ppdb")?"page":undefined}><Icon name="file"/><span>SPMB</span></Link>
    <div className="main-nav-group">
      <button className={`main-nav-trigger${informationIsCurrent?" active":""}`} type="button" aria-expanded={openGroup==="information"} aria-controls="information-nav-menu" onClick={()=>setOpenGroup(openGroup==="information"?null:"information")}>
        <span>Informasi</span><span className="nav-chevron" aria-hidden="true"/>
      </button>
      <div id="information-nav-menu" className="nav-dropdown-panel" hidden={openGroup!=="information"}>
        <Link href="/berita" aria-current={isCurrent("/berita")?"page":undefined} onClick={()=>setOpenGroup(null)}>Berita</Link>
        <Link href="/galeri" aria-current={isCurrent("/galeri")?"page":undefined} onClick={()=>setOpenGroup(null)}>Galeri</Link>
      </div>
    </div>
    <Link href="/kontak" aria-current={isCurrent("/kontak")?"page":undefined}><Icon name="map-pin"/><span>Kontak</span></Link>
  </nav>;
}
