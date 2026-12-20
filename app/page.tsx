import { readFile } from "node:fs/promises";
import { join } from "node:path";
import NdaBuilder from "./nda-builder";
import { standardTermsSource } from "./nda-draft";

export default async function Home() {
  const templates = join(process.cwd(), "templates");
  const [coverTemplate, standardTerms] = await Promise.all([
    readFile(join(templates, "Mutual-NDA-coverpage.md"), "utf8"),
    readFile(join(templates, "Mutual-NDA.md"), "utf8"),
  ]);

  return (
    <NdaBuilder
      coverTemplate={coverTemplate}
      standardTerms={standardTerms
        .replace(/<\/?span\b[^>]*>/g, "")
        .replace("https://commonpaper.com/standards/mutual-nda/1.1/", standardTermsSource)}
    />
  );
}
