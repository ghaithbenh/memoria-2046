/**
 * Seven complementary roles rather than seven copies of the same profile.
 * Names can be added here without touching the About page layout.
 */
export interface TeamRole {
  title: string;
  description: string;
}

export const TEAM: TeamRole[] = [
  {
    title: 'Direction de projet',
    description: 'Garde le cap, les délais et la cohérence entre les huit étapes du musée.',
  },
  {
    title: 'Récit & médiation',
    description: 'Écrit les textes, vérifie les faits et donne une voix claire à chaque œuvre.',
  },
  {
    title: 'Design & accessibilité',
    description:
      "Dessine l'interface et défend un musée lisible, contrasté et utilisable par tous.",
  },
  {
    title: 'Front-end',
    description: 'Assemble les pages avec React, les composants partagés et les transitions.',
  },
  {
    title: 'API & données',
    description: 'Construit le catalogue, les contrats partagés et la base PostgreSQL.',
  },
  {
    title: 'IA & vision',
    description: 'Prépare le guide conversationnel et la reconnaissance visuelle des œuvres.',
  },
  {
    title: 'Qualité & mise en ligne',
    description: 'Teste, mesure, documente et prépare le déploiement de la nuit.',
  },
];
