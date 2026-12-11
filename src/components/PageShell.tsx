import type { ReactNode } from "react";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { createClient } from "../lib/supabase/server";

export async function PageShell({
  title,
  description,
  breadcrumb,
  pageKey,
  children,
}: {
  title: string;
  description: string;
  breadcrumb: string;
  pageKey: string;
  children: ReactNode;
}) {
  const supabase=await createClient();
  const {data:heroSetting}=await supabase.from("settings").select("value").eq("key","page_heroes").maybeSingle();
  const heroMap=heroSetting?.value&&typeof heroSetting.value==="object"
    ? heroSetting.value as Record<string,string>
    : {};
  const heroImage=heroMap[pageKey];
  return (
    <>
      <Header />
      <main>
        <section className={`page-hero${heroImage?" page-hero-with-image":""}`}>
          {heroImage&&<div className="page-hero-media" aria-hidden="true"><img className="page-hero-photo" src={heroImage} alt=""/></div>}
          <div className="container">
            <div className="breadcrumb">Beranda / {breadcrumb}</div>
            <h1 className="page-title">{title}</h1>
            <p>{description}</p>
          </div>
        </section>
        <section className="page-content"><div className="container">{children}</div></section>
      </main>
      <Footer />
    </>
  );
}
