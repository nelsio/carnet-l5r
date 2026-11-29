import type { Character } from "@carnet/core";
import type { FileSync, LinkedFile } from "./linkedFile";

/** Une fiche de la bibliothèque locale (HANDOFF §3.2). */
export interface LibraryEntry {
  /** UUID local. */
  id: string;
  character: Character;
  /** `readonly` : fiche importée en consultation (MJ). */
  mode: "edit" | "readonly";
  /** Date ISO de la dernière modification. */
  updatedAt: string;
  /** Fichier lié (Chrome et Edge desktop uniquement). */
  linkedFile?: LinkedFile;
}

/** Compte rendu d'un enregistrement : écriture du fichier lié, s'il y en a un. */
export interface SaveReport {
  file?: FileSync;
}

/** Accès à la bibliothèque, indépendant de l'interface (HANDOFF §5). */
export interface LibraryStore {
  list(): Promise<LibraryEntry[]>;
  get(id: string): Promise<LibraryEntry | undefined>;
  /** Enregistre, puis écrit dans le fichier lié s'il y en a un (sauf conflit, sauf avec `force`). */
  put(entry: LibraryEntry, opts?: { force?: boolean }): Promise<SaveReport>;
  remove(id: string): Promise<void>;
}

/** Préférences, dans un magasin séparé : thème, lanceur de dés, multiplicateur de blessures, dernière fiche ouverte. */
export interface Prefs {
  theme?: "auto" | "light" | "dark";
  /** Bouton « Lancer » et résultats dans les lanceurs ; affiché par défaut (annexe J.7). */
  diceRoller?: boolean;
  /** Ancienne clé (v2.16.0 et avant), ignorée et supprimée à la première écriture (annexe J.7). */
  showDiceRoller?: boolean;
  /** Multiplicateur des niveaux de blessure après Indemne : Terre × 2 par défaut (annexe E-d). */
  woundMultiplier?: number;
  /** Explications des actions masquées dans l'Assistant ; absente = affichées (annexe 46.2). */
  compactActions?: boolean;
  /** Options du panneau Posture affichées ; absente = repliées (annexe 61.5). */
  stanceOptions?: boolean;
  /** Panneau « Dépenser du Vide » ouvert ; absente = replié (annexe 61.5). */
  voidPanel?: boolean;
  /** Zone « Plus d'options » du lanceur ouverte ; absente = repliée (annexe 66.2). */
  rollerMore?: boolean;
  lastOpenedId?: string;
  persistRequested?: boolean;
}

export interface PrefsStore {
  get(): Promise<Prefs>;
  /** Fusionne `patch` ; une clé à `undefined` est supprimée. */
  set(patch: Partial<Prefs>): Promise<void>;
}

/** Préférences après fusion, sans les clés à `undefined`. */
export function mergePrefs(current: Prefs, patch: Partial<Prefs>): Prefs {
  return Object.fromEntries(Object.entries({ ...current, ...patch }).filter(([, v]) => v !== undefined)) as Prefs;
}

/** Cache brut du grimoire (lot 30) : relu et revalidé par `readGrimoireCache`. */
export interface GrimoireCacheStore {
  get(): Promise<unknown>;
  set(cache: unknown): Promise<void>;
}

export interface Storage {
  library: LibraryStore;
  prefs: PrefsStore;
  grimoire: GrimoireCacheStore;
  /** IndexedDB indisponible : tout vit en mémoire et sera perdu en fermant l'onglet. */
  degraded: boolean;
}
