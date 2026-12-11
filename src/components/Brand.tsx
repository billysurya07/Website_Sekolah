import Link from "next/link";

export function Brand({ light = false, schoolName = "SD Negeri Pangkalan", logoUrl }: { light?: boolean; schoolName?: string; logoUrl?: string | null }) {
  const isDefault = schoolName.toLowerCase().startsWith("sd negeri ");
  const secondary = isDefault ? schoolName.slice("SD Negeri ".length) : "Sekolah Dasar";
  return (
    <Link className={`brand${light ? " brand-light" : ""}`} href="/" aria-label="Beranda SD Negeri Pangkalan">
      {logoUrl ? <img className="brand-mark brand-logo-image" src={logoUrl} alt=""/> : <svg className="brand-mark" viewBox="0 0 44 52" aria-hidden="true">
        <path d="M22 2 40 9v16c0 11.8-7.3 20.5-18 25C11.3 45.5 4 36.8 4 25V9l18-7Z" fill="#12345A"/>
        <path d="M22 7 35 12v13c0 8.7-5.2 15.5-13 19.4C14.2 40.5 9 33.7 9 25V12l13-5Z" fill="#fff"/>
        <path d="M22 10v34c-6-3.5-9.8-9.1-9.8-16.5V15L22 10Z" fill="#E7B642"/>
      </svg>}
      <span>
        <strong>{isDefault ? "SD NEGERI" : schoolName}</strong>
        <b>{secondary}</b>
      </span>
    </Link>
  );
}
