import type { Metadata } from "next";
import { Icon } from "../../components/Icon";
import { PageShell } from "../../components/PageShell";
import { createClient } from "../../lib/supabase/server";
export const metadata: Metadata = { title: "Kontak" };
export const dynamic = "force-dynamic";
export default async function ContactPage() {
  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("school_profile")
    .select("address,district,regency,province,phone,email")
    .eq("id", 1)
    .maybeSingle();
  const { data: settings } = await supabase
    .from("settings")
    .select("value")
    .eq("key", "website")
    .maybeSingle();
  const social =
    settings?.value && typeof settings.value === "object"
      ? (settings.value as Record<string, string>)
      : {};
  const latitude = Number(social.map_latitude);
  const longitude = Number(social.map_longitude);
  const hasCoordinates =
    social.map_latitude?.trim() !== "" &&
    social.map_longitude?.trim() !== "" &&
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180;
  const mapUrl = hasCoordinates
    ? `https://www.google.com/maps?q=${latitude},${longitude}&z=16&output=embed`
    : null;
  return (
    <PageShell
      title="Kontak Sekolah"
      description="Informasi komunikasi resmi akan diperbarui setelah data sekolah tersedia."
      breadcrumb="Kontak"
      pageKey="kontak"
    >
      <div className="contact-grid">
        <div>
          <h2>Kunjungi atau Hubungi Sekolah</h2>
          <div className="content-card">
            <p className="contact-detail">
              <Icon name="map-pin" />
              <strong>Alamat</strong>
              <span>:</span>
              <span>
                {profile?.address ||
                  social.address ||
                  "Belum dicantumkan sampai data lengkap disahkan."}
              </span>
            </p>
            <p className="contact-detail">
              <Icon name="map-pin" />
              <strong>Lokasi</strong>
              <span>:</span>
              <span>
                Kecamatan {profile?.district || "Parungkuda"}, Kabupaten{" "}
                {profile?.regency || "Sukabumi"},{" "}
                {profile?.province || "Jawa Barat"}.
              </span>
            </p>
            <p className="contact-detail">
              <Icon name="phone" />
              <strong>Telepon</strong>
              <span>:</span>
              <span>{profile?.phone || social.phone || "Belum tersedia."}</span>
            </p>
            <p className="contact-detail">
              <Icon name="mail" />
              <strong>Email</strong>
              <span>:</span>
              <span>{profile?.email || social.email || "Belum tersedia."}</span>
            </p>
            {/* {social.facebook&&<p className="contact-detail"><Icon name="arrow-right"/><strong>Facebook</strong><span>:</span><span>{social.facebook}</span></p>}
            {social.instagram&&<p className="contact-detail"><Icon name="arrow-right"/><strong>Instagram</strong><span>:</span><span>{social.instagram}</span></p>}
            {social.youtube&&<p className="contact-detail"><Icon name="arrow-right"/><strong>YouTube</strong><span>:</span><span>{social.youtube}</span></p>} */}
          </div>
          {mapUrl ? (
            <iframe
              className="map-embed"
              src={mapUrl}
              title="Peta lokasi sekolah"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          ) : (
            <div className="map-placeholder">
              <Icon name="map-pin" />
              Peta lokasi menunggu alamat dan koordinat resmi
            </div>
          )}
        </div>
        <form className="content-card contact-form">
          <h2>
            <Icon name="mail" />
            Kirim Pesan
          </h2>
          <label htmlFor="nama">
            <Icon name="users" />
            Nama
          </label>
          <input id="nama" name="nama" required />
          <label htmlFor="email">
            <Icon name="mail" />
            Email
          </label>
          <input id="email" name="email" type="email" required />
          <label htmlFor="pesan">
            <Icon name="file" />
            Pesan
          </label>
          <textarea id="pesan" name="pesan" required />
          <button className="button button-primary" type="button">
            Form Demo — Belum Terhubung
          </button>
        </form>
      </div>
    </PageShell>
  );
}
