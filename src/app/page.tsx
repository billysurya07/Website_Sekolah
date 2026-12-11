import Link from "next/link";
import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { ExpandableText } from "../components/ExpandableText";
import { Icon } from "../components/Icon";
import { createClient } from "../lib/supabase/server";

export const dynamic = "force-dynamic";

function highlightHeroWords(text: string) {
  return text
    .split(/(berkarakter|kreatif|kolaboratif)/gi)
    .map((part, index) =>
      /^(berkarakter|kreatif|kolaboratif)$/i.test(part) ? (
        <span key={index}>{part}</span>
      ) : (
        part
      ),
    );
}

export default async function HomePage() {
  const supabase = await createClient();
  const [
    { data: news },
    { data: profile },
    { data: facilities },
    { data: programs },
    { data: extracurriculars },
    { data: settings },
    { data: announcements },
    { data: events },
    { count: publishedFacilitiesCount },
    { count: publishedProgramsCount },
    { count: approvedStaffCount },
  ] = await Promise.all([
    supabase
      .from("news")
      .select("title,slug,excerpt,image_url,published_at")
      .eq("status", "published")
      .order("published_at", { ascending: false })
      .limit(3),
    supabase
      .from("school_profile")
      .select("name,vision")
      .eq("id", 1)
      .maybeSingle(),
    supabase
      .from("facilities")
      .select("name,description")
      .eq("status", "published")
      .order("sort_order")
      .limit(4),
    supabase
      .from("programs")
      .select("id,name,description,image_url")
      .eq("status", "published")
      .order("sort_order")
      .limit(3),
    supabase
      .from("extracurriculars")
      .select("id,name,description,image_url")
      .eq("status", "published")
      .order("sort_order"),
    supabase
      .from("settings")
      .select("value")
      .eq("key", "website")
      .maybeSingle(),
    supabase
      .from("announcements")
      .select("title,content,published_at")
      .eq("status", "published")
      .order("published_at", { ascending: false })
      .limit(3),
    supabase
      .from("events")
      .select("title,description,starts_at")
      .eq("status", "published")
      .gte("starts_at", new Date().toISOString())
      .order("starts_at")
      .limit(3),
    supabase
      .from("facilities")
      .select("id", { count: "exact", head: true })
      .eq("status", "published"),
    supabase
      .from("programs")
      .select("id", { count: "exact", head: true })
      .eq("status", "published"),
    supabase
      .from("staff")
      .select("id", { count: "exact", head: true })
      .eq("approved_for_publication", true),
  ]);
  const websiteSettings =
    settings?.value && typeof settings.value === "object"
      ? (settings.value as Record<string, string>)
      : {};
  const schoolName = profile?.name || "SD Negeri Pangkalan";
  const heroHeadline =
    websiteSettings.hero_headline ||
    "Membentuk Generasi Cerdas, Berkarakter, dan Kreatif";
  const studentCountValue = websiteSettings.student_count;
  const studentCount = Number(studentCountValue);
  const hasStudentCount =
    typeof studentCountValue === "string" &&
    studentCountValue.trim() !== "" &&
    Number.isInteger(studentCount) &&
    studentCount >= 0;

  return (
    <>
      <Header />
      <main className="homepage">
        <section className="hero hero-home" id="beranda">
          <div className="hero-background" aria-hidden="true">
            <img
              src={
                websiteSettings.hero_image_url ||
                "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1200&q=85"
              }
              alt=""
            />
          </div>
          <div className="container hero-grid">
            <div className="hero-copy">
              <span className="eyebrow">{schoolName}</span>
              <h1>{highlightHeroWords(heroHeadline)}</h1>
              <p>
                {websiteSettings.hero_description ||
                  profile?.vision ||
                  "Berkomitmen mewujudkan pembelajaran bermakna serta mengembangkan potensi murid melalui pembiasaan positif, kolaborasi, dan pembelajaran mendalam."}
              </p>
              <div className="hero-actions">
                <Link className="button button-primary" href="/tentang-kami">
                  Tentang Kami
                </Link>
                <Link className="button button-outline" href="/ppdb">
                  Informasi SPMB
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="school-stats" aria-label="Statistik sekolah">
          <div className="container">
            <div className="school-stats-card">
              <article className="school-stat">
                <span className="school-stat-icon">
                  <Icon name="book" />
                </span>
                <span className="school-stat-value">
                  {publishedProgramsCount ?? 0}
                </span>
                <span className="school-stat-label">Program Pendidikan</span>
              </article>
              <article className="school-stat">
                <span className="school-stat-icon">
                  <Icon name="building" />
                </span>
                <span className="school-stat-value">
                  {publishedFacilitiesCount ?? 0}
                </span>
                <span className="school-stat-label">Fasilitas Sekolah</span>
              </article>
              <article className="school-stat">
                <span className="school-stat-icon">
                  <Icon name="users" />
                </span>
                <span className="school-stat-value">
                  ±{(approvedStaffCount ?? 0).toLocaleString("id-ID")}
                </span>
                <span className="school-stat-label">Guru & Tendik</span>
              </article>
              <article className="school-stat">
                <span className="school-stat-icon">
                  <Icon name="users" />
                </span>
                <span className="school-stat-value">
                  {hasStudentCount
                    ? `±${studentCount.toLocaleString("id-ID")}`
                    : "—"}
                </span>
                <span className="school-stat-label">Jumlah Siswa</span>
              </article>
            </div>
          </div>
        </section>

        <section className="story-section">
          <div className="container">
            <div className="section-heading">
              <span className="section-label">Arah Pendidikan</span>
              <h2>Setiap Langkah Belajar Punya Makna</h2>
            </div>
            <div className="story-grid">
              <div className="story-sticky">
                <img
                  data-parallax
                  src={
                    websiteSettings.hero_image_url ||
                    "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1000&q=80"
                  }
                  alt="Suasana belajar"
                />
                <div className="story-image-caption">
                  <small>VISI SEKOLAH</small>
                  <p className="story-vision">
                    {profile?.vision ||
                      "Murid bertumbuh dalam iman, nalar, kreativitas, karakter, dan kolaborasi."}
                  </p>
                </div>
              </div>
              <div className="story-steps">
                <article className="story-step">
                  <span>01</span>
                  <div>
                    <h3>
                      <Icon name="sparkles" />
                      Beriman dan Bertakwa
                    </h3>
                    <p>
                      Menumbuhkan iman dan ketakwaan sebagai bagian dari arah
                      pendidikan sekolah.
                    </p>
                  </div>
                </article>
                <article className="story-step">
                  <span>02</span>
                  <div>
                    <h3>
                      <Icon name="target" />
                      Bernalar Kritis dan Kreatif
                    </h3>
                    <p>
                      Mendorong murid untuk bertanya, memahami, dan
                      mengembangkan gagasan.
                    </p>
                  </div>
                </article>
                <article className="story-step">
                  <span>03</span>
                  <div>
                    <h3>
                      <Icon name="users" />
                      Berkarakter dan Berkolaborasi
                    </h3>
                    <p>
                      Mengembangkan karakter serta kebiasaan bekerja sama dalam
                      pembelajaran.
                    </p>
                  </div>
                </article>
              </div>
            </div>
          </div>
        </section>

        <section className="section facilities-section" id="fasilitas">
          <div className="container">
            <div className="section-heading split-heading">
              <div>
                <span className="section-number">02</span>
                <span className="section-label">Profil Sekolah</span>
                <h2>Belajar dalam Lingkungan yang Mendukung</h2>
              </div>
              <p>
                {schoolName} berlokasi di Kecamatan Parungkuda, Kabupaten
                Sukabumi, dan berupaya menghadirkan pengalaman belajar yang
                aman, kolaboratif, dan bermakna.
              </p>
            </div>
            {facilities?.length ? (
              <div className="facility-grid">
                {facilities.map(({ name, description }) => (
                  <article className="facility-card" key={name}>
                    <h3>
                      <Icon name="building" />
                      {name}
                    </h3>
                    <ExpandableText text={description || ""} />
                  </article>
                ))}
              </div>
            ) : (
              <div className="status-note">
                <Icon name="building" />
                Belum ada fasilitas yang diterbitkan.
              </div>
            )}
          </div>
        </section>

        {announcements?.length || events?.length ? (
          <section className="section school-updates">
            <div className="container school-updates-grid">
              {announcements?.length ? (
                <div>
                  <h2>
                    <Icon name="megaphone" />
                    Pengumuman
                  </h2>
                  {announcements.map((item, index) => (
                    <article
                      className="content-card"
                      key={`${item.title}-${index}`}
                    >
                      <h3>
                        <Icon name="megaphone" />
                        {item.title}
                      </h3>
                      <ExpandableText
                        className="preserve-lines"
                        text={item.content}
                      />
                    </article>
                  ))}
                </div>
              ) : null}
              {events?.length ? (
                <div>
                  <h2>
                    <Icon name="calendar" />
                    Agenda Mendatang
                  </h2>
                  {events.map((item, index) => (
                    <article
                      className="content-card"
                      key={`${item.title}-${index}`}
                    >
                      <h3>
                        <Icon name="calendar" />
                        {item.title}
                      </h3>
                      <ExpandableText text={item.description || ""} />
                      {item.starts_at && (
                        <small>
                          <Icon name="calendar" />
                          {new Date(item.starts_at).toLocaleString("id-ID")}
                        </small>
                      )}
                    </article>
                  ))}
                </div>
              ) : null}
            </div>
          </section>
        ) : null}

        <section className="section programs-section">
          <div className="container">
            <div className="section-heading split-heading">
              <div>
                <span className="section-number">03</span>
                <span className="section-label">Program Pendidikan</span>
                <h2>Program Sekolah</h2>
              </div>
              <Link className="button button-outline" href="/akademik">
                Lihat Akademik
              </Link>
            </div>
            <div className="program-grid">
              {programs?.length ? (
                programs.map((program) => (
                  <Link
                    className="program-card"
                    href={`/akademik#program-${program.id}`}
                    key={program.id}
                    aria-label={`Lihat program ${program.name} di halaman Akademik`}
                  >
                    <div className="program-media">
                      {program.image_url ? (
                        <img src={program.image_url} alt={program.name} />
                      ) : (
                        <div
                          className="program-image-placeholder"
                          aria-hidden="true"
                        >
                          <Icon name="book" />
                        </div>
                      )}
                      <span className="program-category">Program</span>
                    </div>
                    <div className="program-body">
                      <h3>{program.name}</h3>
                      {program.description && (
                        <p className="program-excerpt">{program.description}</p>
                      )}
                    </div>
                  </Link>
                ))
              ) : (
                <div className="status-note">
                  <Icon name="book" />
                  Informasi program akan ditampilkan setelah konten program
                  diterbitkan oleh admin.
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="section extracurriculars-section">
          <div className="container">
            <div className="section-heading split-heading">
              <div>
                <span className="section-number">04</span>
                <span className="section-label">Pengembangan Minat</span>
                <h2>Ekstrakurikuler</h2>
              </div>
            </div>
            <div className="program-grid">
              {extracurriculars?.length ? (
                extracurriculars.map((activity) => (
                  <article className="program-card" key={activity.id}>
                    <div className="program-media">
                      {activity.image_url ? (
                        <img
                          src={activity.image_url}
                          alt={activity.name}
                        />
                      ) : (
                        <div
                          className="program-image-placeholder"
                          aria-hidden="true"
                        >
                          <Icon name="sparkles" />
                        </div>
                      )}
                      <span className="program-category">Ekstrakurikuler</span>
                    </div>
                    <div className="program-body">
                      <h3>{activity.name}</h3>
                      {activity.description && (
                        <p className="program-excerpt">
                          {activity.description}
                        </p>
                      )}
                    </div>
                  </article>
                ))
              ) : (
                <div className="status-note">
                  <Icon name="sparkles" />
                  Informasi ekstrakurikuler akan ditampilkan setelah diterbitkan
                  oleh admin.
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="section news-section" id="berita">
          <div className="container">
            <div className="section-heading split-heading">
              <div>
                <span className="section-number">05</span>
                <span className="section-label">Berita & Kegiatan</span>
                <h2>Kabar Terbaru Sekolah</h2>
              </div>
              <Link className="button button-outline" href="/berita">
                Lihat Semua Berita
              </Link>
            </div>
            <div className="news-grid">
              {news?.length ? (
                news.map((item) => (
                  <article className="news-card" key={item.slug}>
                    {item.image_url && (
                      <img src={item.image_url} alt={item.title} />
                    )}
                    <div className="news-body">
                      <h3>
                        <Link href={`/berita/${item.slug}`}>
                          <Icon name="megaphone" />
                          {item.title}
                        </Link>
                      </h3>
                      <ExpandableText text={item.excerpt || ""} />
                      <Link href={`/berita/${item.slug}`}>
                        Baca Selengkapnya <Icon name="arrow-right" />
                      </Link>
                    </div>
                  </article>
                ))
              ) : (
                <div className="status-note">
                  <Icon name="megaphone" />
                  Belum ada berita terverifikasi untuk ditampilkan.
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="ppdb-band" id="spmb">
          <div className="container ppdb-grid">
            <div>
              <span className="section-label light">Penerimaan Murid Baru</span>
              <h2>Informasi SPMB</h2>
              <p>
                Jadwal dan persyaratan resmi ditampilkan setelah ditetapkan
                sekolah.
              </p>
            </div>
            <Link className="button button-gold" href="/ppdb">
              Lihat Informasi SPMB <Icon name="arrow-right" />
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
