import { fileURLToPath } from "node:url";
import { qualitySuite } from "@demo/testing/checks";
import { SITE } from "../src/lib/site";

qualitySuite({
  name: SITE.name,
  jsonLdType: "SoftwareApplication",
  appDir: fileURLToPath(new URL("..", import.meta.url)),
});
