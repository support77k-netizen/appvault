import Image from "next/image";
import type { PublicApp } from "@/lib/types";

const palettes = [
  "linear-gradient(140deg,#7b70ee,#443c9b)",
  "linear-gradient(140deg,#37bba9,#1b6d7c)",
  "linear-gradient(140deg,#ed9b68,#ad4f58)",
  "linear-gradient(140deg,#657edb,#254c8b)",
  "linear-gradient(140deg,#bb7cde,#693f9f)",
  "linear-gradient(140deg,#4ebc9b,#256e68)",
];

export function AppIcon({ app, size = "normal" }: { app: Pick<PublicApp, "name" | "slug" | "iconUrl">; size?: "normal" | "large" }) {
  const palette = palettes[app.slug.length % palettes.length];
  return (
    <span className={`app-icon app-icon-${size}`} style={{ background: palette }} aria-hidden="true">
      {app.iconUrl ? (
        <Image src={app.iconUrl} alt="" fill sizes={size === "large" ? "88px" : "60px"} style={{ objectFit: "cover" }} />
      ) : (
        <span>{app.name.slice(0, 1).toUpperCase()}</span>
      )}
      <style jsx>{`
        .app-icon-large { width: 88px; height: 88px; border-radius: 25px; font-size: 2rem; }
        @media(max-width:700px) { .app-icon-large { width: 72px; height: 72px; border-radius: 21px; } }
      `}</style>
    </span>
  );
}
