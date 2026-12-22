import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Logo } from "@/components/site/brand/Logo";
import { Seo } from "@/components/site/Seo";
import { seo } from "@/components/site/content";
import { confirmerNewsletter } from "@/lib/publicApi";

/*
 * Page où Brevo renvoie après le clic sur le lien de confirmation de l'inscription
 * newsletter (`?t=<jeton chiffré>`). Transmet le jeton au serveur de l'app, qui
 * enregistre l'inscription dans Dolibarr. Non indexée.
 */
export default function NewsletterConfirmee() {
  // Jeton lu une fois au montage ; sans jeton, erreur d'emblée.
  const [t] = useState(() => new URLSearchParams(window.location.search).get("t") ?? "");
  const [etat, setEtat] = useState<"attente" | "ok" | "erreur">(t ? "attente" : "erreur");
  const [message, setMessage] = useState(t ? "" : "Lien incomplet.");
  const lance = useRef(false);

  useEffect(() => {
    // Le jeton n'a plus rien à faire dans la barre d'adresse.
    window.history.replaceState(null, "", window.location.pathname);
    if (!t || lance.current) return; // StrictMode : un seul envoi (serveur idempotent de toute façon)
    lance.current = true;
    confirmerNewsletter(t)
      .then(() => setEtat("ok"))
      .catch((e: Error) => {
        setEtat("erreur");
        setMessage(e.message);
      });
  }, [t]);

  return (
    <div className="min-h-svh bg-background px-5 py-12">
      <Seo title={seo.newsletter.title} description={seo.newsletter.description} path="/newsletter/confirmee" noindex />
      <div className="mx-auto w-full max-w-xl text-center">
        <header className="mb-10 flex justify-center">
          <Link to="/" aria-label="Retour à l'accueil">
            <Logo variant="full" className="h-auto w-[21.5rem]" />
          </Link>
        </header>
        <main className="space-y-4" aria-live="polite">
          {etat === "attente" && <p className="text-foreground/70">Validation de votre inscription…</p>}
          {etat === "ok" && (
            <>
              <h1 className="font-display text-2xl text-aubergine">Inscription confirmée, merci !</h1>
              <p className="text-foreground/80">
                Vous recevrez désormais les nouvelles d'ABS par courriel. Chaque envoi contient un lien pour vous
                désinscrire en un clic.
              </p>
            </>
          )}
          {etat === "erreur" && (
            <>
              <h1 className="font-display text-2xl text-aubergine">Ce lien ne fonctionne plus</h1>
              <p className="text-foreground/80">
                {message} Le lien de confirmation est valable 7 jours : réinscrivez-vous depuis le bas de la page
                d'accueil pour en recevoir un nouveau.
              </p>
            </>
          )}
          <p>
            <Link to="/" className="text-aubergine underline underline-offset-2">Retour à l'accueil</Link>
          </p>
        </main>
      </div>
    </div>
  );
}
