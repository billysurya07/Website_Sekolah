"use client";

import { useEffect, useState } from "react";

export function LocalImageField({
  name,
  label,
  currentUrl,
}: {
  name: string;
  label: string;
  currentUrl?: string | null;
}) {
  const [preview, setPreview] = useState(currentUrl || "");

  useEffect(() => {
    setPreview(currentUrl || "");
  }, [currentUrl]);

  useEffect(() => {
    return () => {
      if (preview.startsWith("blob:")) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  return (
    <div className="local-image-field">
      <label htmlFor={name}>{label}</label>
      <input
        id={name}
        name={name}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={(event) => {
          const file = event.currentTarget.files?.[0];
          if (file) setPreview(URL.createObjectURL(file));
          else setPreview(currentUrl || "");
        }}
      />
      {preview && <img className="local-image-preview" src={preview} alt={`Pratinjau ${label.toLowerCase()}`} />}
      <small>JPG, PNG, atau WebP · maksimal 5 MB</small>
    </div>
  );
}
