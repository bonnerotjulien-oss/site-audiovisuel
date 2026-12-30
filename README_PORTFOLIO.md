# Portfolio vidéo
- Public : https://julienbonnerot.fr/portfolio.html
- Gestion : https://julienbonnerot.fr/portfolio-admin.html (non indexée, aucune donnée sensible sur cette page, écriture réservée à un jeton GitHub autorisé).
- Créer un jeton à permissions fines sur GitHub, limité au dépôt site-audiovisuel, Contents Read and write. Ne jamais le partager ni le committer. Saisir le jeton dans le formulaire, puis Charger les réalisations. Il reste seulement dans le champ de la page, n'est pas enregistré.
- Coller l'URL de la vidéo hébergée (YouTube, Vimeo, Drive, MP4 HTTPS), choisir titre, catégorie, crédit, description, miniature facultative, cocher les droits, publier.
- Vérifier les liens en fenêtre de navigation privée et l'autorisation de diffusion avant publication. Les liens privés ne sont pas publiables directement.
- Les mises à jour sont enregistrées dans portfolio.json sur main, via l'API GitHub authentifiée, et suivent la publication habituelle GitHub Pages. L'historique GitHub est public : ne jamais y mettre un lien confidentiel. Le retrait retire la vidéo du portfolio, mais pas de l'historique Git ni de son hébergeur.
- Un aperçu local affiche les données de portfolio.json, sans jeton ni écriture. Pour tester localement : python -m http.server 8000, ouvrir /portfolio.html.
