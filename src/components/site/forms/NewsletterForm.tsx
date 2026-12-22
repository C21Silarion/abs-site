import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { PaperButton } from "@/components/site/ui/PaperButton";
import { submitPublicNewsletter } from "@/lib/publicApi";
import { usePublicFormToken } from "@/lib/usePublicFormToken";

/*
 * Inscription à la newsletter (pied de page). Passe par le serveur de l'app
 * (`POST /api/public/newsletter`) qui envoie un email de confirmation Brevo :
 * rien n'est enregistré avant le clic sur le lien (double opt-in). Prénom et nom
 * facultatifs. Même réponse que l'adresse soit connue ou non.
 */
const champ =
  "h-11 w-full rounded-lg border border-creme/20 bg-creme/5 px-3 text-creme placeholder:text-creme/40";

export function NewsletterForm() {
  const formToken = usePublicFormToken();
  const [email, setEmail] = useState("");
  const [prenom, setPrenom] = useState("");
  const [nom, setNom] = useState("");
  const [hp, setHp] = useState("");
  const [envoi, setEnvoi] = useState(false);
  const [fait, setFait] = useState(false);
  const [erreur, setErreur] = useState("");

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErreur("");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErreur("Indiquez une adresse email valide.");
      return;
    }
    if (envoi) return;
    setEnvoi(true);
    try {
      await submitPublicNewsletter({ email: email.trim(), prenom: prenom.trim(), nom: nom.trim(), hp }, formToken);
      setFait(true);
    } catch (err) {
      setErreur((err as Error).message);
    } finally {
      setEnvoi(false);
    }
  };

  if (fait) {
    return (
      <p className="mt-4 text-sm text-creme/80" role="status">
        Merci ! Un email de confirmation vient de vous être envoyé : cliquez sur le lien qu'il contient pour
        valider votre inscription (pensez à regarder dans les indésirables).
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="mt-4 space-y-2">
      <p className="text-sm text-creme/70">Recevez nos nouvelles par courriel.</p>
      <div className="flex gap-2">
        <label className="sr-only" htmlFor="nl-prenom">Prénom (facultatif)</label>
        <input id="nl-prenom" value={prenom} onChange={(e) => setPrenom(e.target.value)} autoComplete="given-name" placeholder="Prénom" className={champ} />
        <label className="sr-only" htmlFor="nl-nom">Nom (facultatif)</label>
        <input id="nl-nom" value={nom} onChange={(e) => setNom(e.target.value)} autoComplete="family-name" placeholder="Nom" className={champ} />
      </div>
      <div className="flex items-center gap-2">
        <label className="sr-only" htmlFor="nl-email">Adresse email</label>
        <input
          id="nl-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          placeholder="vous@exemple.fr"
          className={champ}
        />
        {/* Honeypot — doit rester vide (rempli seulement par les robots) */}
        <input type="text" name="site_web" value={hp} onChange={(e) => setHp(e.target.value)} tabIndex={-1} aria-hidden="true" autoComplete="off" className="hidden" />
        <PaperButton variant="warmSmall" type="submit" className={envoi ? "pointer-events-none h-11 px-6 text-base opacity-60" : "h-11 px-6 text-base"}>
          {envoi ? "…" : "OK"}
        </PaperButton>
      </div>
      {erreur && <p className="rounded bg-creme/10 px-2 py-1 text-sm text-orange" role="alert">{erreur}</p>}
      <p className="text-xs text-creme/50">
        Prénom et nom facultatifs. Désinscription en un clic dans chaque email.{" "}
        <Link to="/vie-privee" className="underline underline-offset-2 hover:text-creme/80">Vos données</Link>
      </p>
    </form>
  );
}
