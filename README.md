# Songo

Jeu de semailles Ekang en HTML/CSS/JavaScript.

## Déploiement

### Option 1 : GitHub Pages
1. Crée un dépôt GitHub.
2. Dans ce dossier, initialise Git :
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/<ton-nom>/<nom-du-repo>.git
   git push -u origin main
   ```
3. Sur GitHub, active `Pages` dans les paramètres du dépôt.
   - Source : `main` branch
   - Dossier : `/root`
4. Ton site sera accessible via `https://<ton-nom>.github.io/<nom-du-repo>/`.

### Option 2 : Netlify
1. Crée un compte sur https://www.netlify.com.
2. Tu peux faire un "drag and drop" du dossier `Songo` dans Netlify Drop.
3. Ou bien connecte ton dépôt GitHub et sélectionne ce projet.
4. Netlify déploie automatiquement un site statique.

### Option 3 : Vercel
1. Crée un compte sur https://vercel.com.
2. Connecte ton dépôt GitHub.
3. Import ton projet et choisis "Framework: Other".
4. Le site sera déployé automatiquement.

### Prévisualisation locale
Pour tester en local avant le déploiement :
```bash
cd /home/flamel/Documents/Songo
python3 -m http.server 8000
```
Puis ouvre `http://localhost:8000`.

## Remarques
- C’est une application 100% statique, donc GitHub Pages / Netlify / Vercel fonctionnent parfaitement.
- Le site utilise `index.html`, `style.css` et `script.js`.
