import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Vyntara — Print. Press. Flex.",
    short_name: "Vyntara",
    description: "Custom merch, jerseys and vinyl. Made loud in Nairobi.",
    start_url: "/",
    display: "standalone",
    background_color: "#0B0B0F",
    theme_color: "#C6FF3D",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
