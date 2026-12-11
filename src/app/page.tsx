import fs from "node:fs";
import path from "node:path";
import SiteScripts from "@/components/SiteScripts";

export const dynamic = "force-static";

// Page markup generated from source/site.html (see tools/port_html.py).
const html = fs.readFileSync(path.join(process.cwd(), "src", "content", "body.html"), "utf8");

export default function Home() {
  return (
    <>
      <div id="site-root" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: html }} />
      <SiteScripts />
    </>
  );
}
