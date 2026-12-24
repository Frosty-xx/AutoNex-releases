import Download from "@/components/download";
import Facts from "@/components/facts";
import Hero from "@/components/hero";
import Screens from "@/components/screens";
import Showroom from "@/components/showroom";
import SiteFooter from "@/components/site-footer";
import SiteNav from "@/components/site-nav";
import SmoothScroll from "@/components/smooth-scroll";
import Vehicles from "@/components/vehicles";
import { latestRelease } from "@/lib/release";

export default async function Home() {
  const release = await latestRelease();
  return (
    <>
      <SmoothScroll />
      <SiteNav />
      <main>
        <Hero release={release} />
        <Showroom />
        <Screens />
        <Vehicles />
        <Facts />
        <Download release={release} />
      </main>
      <SiteFooter />
    </>
  );
}
