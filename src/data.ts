export type Utilisateur = {
  id: number
  nom: string
  email: string
  role: "admin" | "user"
}

export type Livre = {
  id: number
  titre: string
  auteur: string
  genre: string
  annee: number
  stock: number
  disponible: boolean
  image: string
}

export type Emprunt = {
  id: number
  livre: Livre
  user?: Utilisateur
  dateEmprunt: string
  dateRetourPrevue: string
  dateRetourEffective?: string
  statut: "en_cours" | "en_retard" | "retourne"
}

export const genres = ["Tous", "Roman", "Roman historique", "Philosophie", "Satire"]