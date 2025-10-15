# 🐛 Instructions de débogage pour ChangerDate

## Étape 1 : Vérifier que le plugin est chargé

1. Ouvrez Discord
2. Appuyez sur `Ctrl+Shift+I` pour ouvrir la console
3. Dans la console, tapez :
```javascript
BdApi.Plugins.get("ChangerDate")
```
4. Vous devriez voir les informations du plugin

## Étape 2 : Vérifier les paramètres

Dans la console, tapez :
```javascript
BdApi.loadData("ChangerDate", "settings")
```

Vous devriez voir quelque chose comme :
```json
{
  "customDate": "2025-09-20",
  "enablePlugin": true,
  "shareMyDate": true,
  "gistId": ""
}
```

## Étape 3 : Forcer le remplacement manuellement

Dans la console, tapez :
```javascript
// Trouver tous les éléments contenant "Member Since"
const elements = Array.from(document.querySelectorAll('*')).filter(el => 
  el.textContent && el.textContent.includes('Member Since')
);
console.log('Éléments "Member Since" trouvés:', elements.length);
elements.forEach(el => console.log(el));
```

## Étape 4 : Vérifier votre ID utilisateur

Dans la console, tapez :
```javascript
BdApi.Webpack.getModule(m => m.getCurrentUser && m.getUser).getCurrentUser().id
```

Notez cet ID, vous en aurez besoin.

## Étape 5 : Test manuel de remplacement

Dans la console, copiez-collez ce code :
```javascript
// Configuration
const customDate = "2025-09-20"; // CHANGEZ CETTE DATE
const formattedDate = new Date(customDate).toLocaleDateString('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric'
});

console.log('Date formatée:', formattedDate);

// Trouver et remplacer
const dateRegex = /\b([A-Z][a-z]{2})\s+(\d{1,2}),\s+(\d{4})\b/g;
let replaced = 0;

const processNode = (node) => {
  if (node.nodeType === Node.TEXT_NODE) {
    const text = node.textContent;
    if (dateRegex.test(text)) {
      let parent = node.parentElement;
      let foundMemberSince = false;
      
      for (let i = 0; i < 10 && parent; i++) {
        if (parent.textContent && parent.textContent.includes('Member Since')) {
          foundMemberSince = true;
          break;
        }
        parent = parent.parentElement;
      }
      
      if (foundMemberSince) {
        const oldText = node.textContent;
        node.textContent = node.textContent.replace(dateRegex, formattedDate);
        if (oldText !== node.textContent) {
          console.log('✅ Remplacé:', oldText, '→', node.textContent);
          replaced++;
        }
      }
    }
  } else if (node.nodeType === Node.ELEMENT_NODE) {
    node.childNodes.forEach(child => processNode(child));
  }
};

processNode(document.body);
console.log(`Total remplacé: ${replaced}`);
```

## Étape 6 : Vérifier les logs du plugin

Après avoir ouvert votre profil, regardez dans la console pour voir :
- `👤 Utilisateur actuel: [VOTRE_ID]`
- `✅ Date remplacée: ...`

## Solutions courantes

### Le plugin ne se charge pas
- Vérifiez que BetterDiscord est installé
- Vérifiez que ZeresPluginLibrary est installé
- Redémarrez Discord complètement (pas juste Ctrl+R)

### La date ne change pas
1. Vérifiez que `enablePlugin` est à `true`
2. Vérifiez que `shareMyDate` est à `true`
3. Vérifiez que la date est au bon format `YYYY-MM-DD`
4. Essayez de recharger Discord (Ctrl+R)
5. Essayez le test manuel (Étape 5)

### Le plugin crash
- Ouvrez la console et cherchez les erreurs en rouge
- Copiez l'erreur et cherchez la ligne correspondante dans le code

## Rapport de bug

Si rien ne fonctionne, fournissez :
1. La sortie de l'Étape 2 (vos paramètres)
2. La sortie de l'Étape 3 (nombre d'éléments trouvés)
3. La sortie de l'Étape 4 (votre ID)
4. La sortie de l'Étape 5 (résultat du test manuel)
5. Toute erreur visible dans la console
