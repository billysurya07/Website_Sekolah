import Link from "next/link";
import { Brand } from "./Brand";
import { HeaderNavigation } from "./HeaderNavigation";
import { MobileBottomNavigation } from "./MobileBottomNavigation";
import { ThemeToggle } from "./ThemeToggle";
import { createClient } from "../lib/supabase/server";

export async function Header() {
  const supabase=await createClient();
  const {data:profile}=await supabase.from("school_profile").select("name,logo_url").eq("id",1).maybeSingle();
  return <>
    <header className="site-header">
      <div className="container nav-wrap">
        <Brand schoolName={profile?.name||"SD Negeri Pangkalan"} logoUrl={profile?.logo_url}/>
        <HeaderNavigation/>
        <ThemeToggle/>
        <Link className="button button-primary nav-cta" href="/kontak">Hubungi Kami</Link>
      </div>
    </header>
    <MobileBottomNavigation/>
  </>;
}
