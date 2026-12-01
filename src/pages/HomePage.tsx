import { Hero } from "@/components/site/sections/Hero";
import { Plaidoyer } from "@/components/site/sections/Plaidoyer";
import { SolidariteExiles } from "@/components/site/sections/SolidariteExiles";
import { ChiffresCles } from "@/components/site/sections/ChiffresCles";
import { ParcoursHebergeur } from "@/components/site/sections/ParcoursHebergeur";
import { ParcoursReferent } from "@/components/site/sections/ParcoursReferent";
import { Projets } from "@/components/site/sections/Projets";
import { Ressources } from "@/components/site/sections/Ressources";
import { SiteFooter } from "@/components/site/sections/SiteFooter";
import { Section } from "@/components/site/ui/Section";
import { Fil } from "@/components/site/brand/Fil";
import { HouseScatter } from "@/components/site/brand/HouseScatter";
import { Disclosure } from "@/components/site/ui/Disclosure";
import { HebergeurForm } from "@/components/site/forms/HebergeurForm";
import { BenevoleForm } from "@/components/site/forms/BenevoleForm";
import { DispoForm } from "@/components/site/forms/DispoForm";
import { formulaires, seo } from "@/components/site/content";
import { Seo } from "@/components/site/Seo";

/*
 * Site monopage (CDC §4) — parcours descendant sur une seule page.
 * Les CTA jumeaux du héros défilent vers les ancres #heberger / #referent.
 * Chaque tunnel de réassurance est suivi de son formulaire (replié par défaut).
 */
export default function HomePage() {
  return (
    <div
      className="relative min-h-svh overflow-hidden bg-background"
      style={{
        backgroundImage:
          "linear-gradient(to right, var(--creme-deep) 0, var(--creme) 400px, var(--creme) calc(100% - 400px), var(--creme-deep) 100%)",
      }}
    >
      <Seo title={seo.accueil.title} description={seo.accueil.description} path="/" />

      {/* Fil conducteur orange — couche décorative derrière le contenu. */}
      <Fil className="absolute inset-0 z-1 h-full w-full" />

      {/* Maisons « fait main » en filigrane, semées procéduralement (variantes
          maison*.svg), derrière le contenu. Placement stable via `seed`. */}
      <HouseScatter />

      <div className="relative z-10">
        <main>
          <Hero hebergerTarget="heberger" referentTarget="referent" />
          <Plaidoyer />
          <SolidariteExiles />

          {/* Tunnels de réassurance : « Comment ça marche ? » + passage à l'action */}
          <ParcoursHebergeur id="heberger" showTypes />
          <Section className="pt-0 sm:pt-0">
            <Disclosure id="formulaire-hebergeur" cornerSeed={301} tone="aubergine" titre={formulaires.hebergeur.titre} hint={formulaires.hebergeur.hint}>
              <HebergeurForm />
            </Disclosure>
            <div className="mt-6">
              <Disclosure id="formulaire-disponibilite" cornerSeed={302} quiet titre={formulaires.dispo.titre}>
                <DispoForm />
              </Disclosure>
            </div>
          </Section>

          <ChiffresCles />

          <ParcoursReferent id="referent" />
          <Section className="pt-0 sm:pt-0">
            <Disclosure id="formulaire-benevole" cornerSeed={303} tone="aubergine" titre={formulaires.benevole.titre} hint={formulaires.benevole.hint}>
              <BenevoleForm />
            </Disclosure>
          </Section>

          <Projets id="projets" withVideo />
          <Ressources id="ressources" />
        </main>
        <SiteFooter />
      </div>
    </div>
  );
}
