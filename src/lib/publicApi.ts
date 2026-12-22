/**
 * Accès aux formulaires publics de l'outil interne ABS depuis le site vitrine.
 *
 * Le site et l'outil interne partagent la même origine en production (Caddy sert
 * le site à `/` et proxifie `/api` vers le backend) ; en dev, le proxy Vite
 * (`vite.config.ts`) renvoie `/api` vers `http://localhost:3000`. La base reste
 * donc relative par défaut. `VITE_API_BASE` permet de basculer en cross-origin
 * si le site venait à être hébergé sur un domaine distinct.
 *
 * Contrat anti-abus (identique côté outil interne) :
 *  - jeton récupéré au montage du formulaire (`getPublicFormToken`) → renvoyé à
 *    la soumission (nonce + piège temporel ≥ 3 s) ;
 *  - honeypot `hp` ;
 *  - POST sans cookie de session (`credentials` omis).
 * NB : ne jamais exposer le nom de l'outil interne côté site public (cf. CLAUDE.md).
 */

const API_BASE = import.meta.env.VITE_API_BASE ?? "/api";

// ── Chiffres publics (section ChiffresCles) ─────────────────────────────────
// Précalculés côté outil interne (snapshot quotidien) et servis en lecture seule
// par GET /api/public/stats. Le site ne touche jamais Grist ; il n'a pas de clé.

/** Compteur de personnes ventilé enfants / adultes. */
export interface PersonSplit {
  total: number;
  enfants: number;
  adultes: number;
}

/** Chiffres d'un périmètre (depuis le début ou une année). */
export interface ScopeStats {
  personnesAccueillies: PersonSplit;
  nuitees: number;
  personneNuitees: PersonSplit;
  famillesHebergeuses: number;
  heuresBenevolat: number;
  kmParcourus: number;
  tauxReussiteSuivis: number;
}

export interface PublicStats {
  asOf: string;
  anneesExistence: number;
  benevoles: number;
  hebergeursInscrits: number;
  /** Personnes actuellement hébergées par ABS (snapshot, pas un cumul). */
  personnesHebergees: PersonSplit;
  /** Hébergeurs ABS hébergeant actuellement (snapshot, pas un cumul). */
  hebergeursOccupes: number;
  /** Nuitées ABS des 12 derniers mois glissants. */
  nuitees12Mois: number;
  years: number[];
  total: ScopeStats;
  parAnnee: Record<string, ScopeStats>;
}

/** Récupère les chiffres publics, ou `null` si indisponible (repli placeholders). */
export async function getPublicStats(): Promise<PublicStats | null> {
  try {
    const res = await fetch(`${API_BASE}/public/stats`);
    if (!res.ok) return null;
    return (await res.json()) as PublicStats;
  } catch {
    return null;
  }
}

/** Jeton anti-abus à récupérer au chargement d'un formulaire public, puis à
 *  renvoyer dans la soumission. "" si indisponible. */
export async function getPublicFormToken(): Promise<string> {
  try {
    const res = await fetch(`${API_BASE}/public/form-token`);
    if (!res.ok) return "";
    return ((await res.json()) as { token?: string }).token ?? "";
  } catch {
    return "";
  }
}

async function postPublic(path: string, payload: Record<string, unknown>, formToken: string): Promise<void> {
  const res = await fetch(`${API_BASE}/public/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...payload, formToken }),
  });
  if (!res.ok) {
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(data.error ?? `Erreur ${res.status}`);
  }
}

/** Inscription à la newsletter : envoie l'email de confirmation (double opt-in). */
export function submitPublicNewsletter(payload: { email: string; prenom: string; nom: string; hp: string }, formToken: string): Promise<void> {
  return postPublic("newsletter", payload, formToken);
}

/** Lien de confirmation cliqué (page /newsletter/confirmee) ; lève une erreur si invalide ou expiré. */
export async function confirmerNewsletter(t: string): Promise<void> {
  const res = await fetch(`${API_BASE}/public/newsletter/confirmer`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ t }),
  });
  if (!res.ok) {
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(data.error ?? `Erreur ${res.status}`);
  }
}

/** Candidature bénévole — sans cookie de session. */
export function submitPublicBenevole(payload: Record<string, unknown>, formToken: string): Promise<void> {
  return postPublic("benevole", payload, formToken);
}

/** Candidature hébergeur potentiel — sans cookie de session. */
export function submitPublicHebergeur(payload: Record<string, string>, formToken: string): Promise<void> {
  return postPublic("hebergeur", payload, formToken);
}

/** Déclaration de disponibilité d'un hébergeur existant — sans cookie. */
export function submitPublicHebergeurDispo(payload: {
  identifiant: string;
  dateDebut?: string;
  dateFin?: string;
  dateDebut2?: string;
  dateFin2?: string;
  dateDebut3?: string;
  dateFin3?: string;
  texteLibre?: string;
  hp?: string; // honeypot
}, formToken: string): Promise<void> {
  return postPublic("hebergeur-dispo", payload, formToken);
}

/** Rôle d'un membre dans une orientation de demandeur(s) par une structure tierce. */
export type RoleFamille = "parent" | "conjoint" | "proche" | "enfant" | "mna";

/** Un membre saisi dans le formulaire public d'orientation `/orienter`. */
export interface MembreOrientation {
  role: RoleFamille;
  Nom?: string;
  Prenom?: string;
  DateNaissance?: string; // yyyy-MM-dd
  Genre?: string;
  Nationalite?: string;
  Langues?: string; // libre, séparé par virgules
  Tel?: string;
  Email?: string;
  Situation?: string;
  DateBesoin?: string; // yyyy-MM-dd
}

/** Orientation d'un demandeur (ou famille) par une structure tierce — sans cookie. */
export function submitPublicDemandeur(payload: {
  organisation: string;
  agent?: string;
  contact?: string;
  members: MembreOrientation[];
  hp?: string; // honeypot
}, formToken: string): Promise<void> {
  return postPublic("demandeur", payload, formToken);
}
