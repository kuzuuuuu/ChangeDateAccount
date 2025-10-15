# Guide de Configuration - ChangerDate

## 🎯 Configuration de base

### Format de date
Le plugin utilise le format **ISO 8601** pour les dates : `YYYY-MM-DD`

**Exemples valides :**
- `2025-09-20` → 20 septembre 2025
- `2024-01-15` → 15 janvier 2024
- `2023-12-31` → 31 décembre 2023

**Exemples invalides :**
- ❌ `20/09/2025` (format français)
- ❌ `09-20-2025` (format américain)
- ❌ `2025/09/20` (mauvais séparateur)

## 🔧 Paramètres disponibles

### 1. Date personnalisée
**Chemin :** Paramètres du plugin > Date personnalisée

**Description :** Définit la date d'adhésion qui sera affichée

**Valeur par défaut :** `2025-09-20`

**Comment modifier :**
1. Ouvrez les paramètres du plugin
2. Entrez la nouvelle date au format `YYYY-MM-DD`
3. Cliquez sur "Sauvegarder"

### 2. Activer le plugin
**Chemin :** Paramètres du plugin > Activer le plugin

**Description :** Active ou désactive la modification de la date

**Valeur par défaut :** Activé (true)

**Utilisation :**
- ✅ Activé : La date personnalisée sera affichée
- ❌ Désactivé : La date originale sera affichée

## 📅 Exemples de dates courantes

### Dates "anciennes" populaires
```
2015-01-01  → Début 2015 (Discord lancé en 2015)
2016-05-13  → Date de lancement public de Discord
2017-01-01  → Début 2017
2018-06-15  → Mi-2018
```

### Dates récentes
```
2024-01-01  → Début 2024
2024-06-01  → Mi-2024
2025-01-01  → Début 2025
2025-09-20  → Septembre 2025 (défaut du plugin)
```

## 🎨 Personnalisation avancée

### Modifier la date par défaut dans le code

Si vous souhaitez changer la date par défaut du plugin :

1. Ouvrez `ChangerDate.plugin.js`
2. Trouvez la section `defaultSettings` :
```javascript
this.defaultSettings = {
    customDate: "2025-09-20",  // ← Modifiez cette ligne
    enablePlugin: true
};
```
3. Remplacez `"2025-09-20"` par votre date préférée
4. Sauvegardez et rechargez le plugin

### Modifier le fuseau horaire

Par défaut, le plugin utilise UTC (00:00:00Z). Pour changer :

1. Trouvez cette ligne dans le code :
```javascript
const customDate = new Date(this.settings.customDate + "T00:00:00Z");
```

2. Modifiez le fuseau horaire :
```javascript
// Pour UTC+2 (Paris en été)
const customDate = new Date(this.settings.customDate + "T00:00:00+02:00");

// Pour UTC-5 (New York)
const customDate = new Date(this.settings.customDate + "T00:00:00-05:00");
```

## 💡 Conseils d'utilisation

### Dates réalistes
Pour que la modification soit crédible :
- Ne choisissez pas une date antérieure à mai 2015 (lancement de Discord)
- Évitez les dates futures
- Considérez l'âge de votre compte réel

### Compatibilité serveur
- Certains serveurs ont des restrictions basées sur l'âge du compte
- Ce plugin ne contourne **PAS** ces restrictions côté serveur
- Il modifie uniquement l'affichage visuel local

### Performance
- Le plugin a un impact minimal sur les performances
- Vous pouvez le désactiver temporairement sans le désinstaller

## 🔄 Réinitialisation des paramètres

Pour revenir aux paramètres par défaut :

**Méthode 1 : Via l'interface**
1. Ouvrez les paramètres du plugin
2. Entrez `2025-09-20` dans "Date personnalisée"
3. Activez "Activer le plugin"
4. Sauvegardez

**Méthode 2 : Suppression des données**
1. Désactivez le plugin
2. Supprimez le fichier de configuration :
   ```
   C:\Users\VotreNom\AppData\Roaming\BetterDiscord\data\ChangerDate\settings.json
   ```
3. Réactivez le plugin

## 📊 Stockage des paramètres

Les paramètres sont sauvegardés dans :
```
C:\Users\VotreNom\AppData\Roaming\BetterDiscord\data\ChangerDate\settings.json
```

**Format du fichier :**
```json
{
  "customDate": "2025-09-20",
  "enablePlugin": true
}
```

Vous pouvez modifier ce fichier directement (Discord doit être fermé).

## ⚠️ Limitations

1. **Affichage local uniquement** : Les autres utilisateurs ne voient pas votre date modifiée
2. **Pas de contournement de restrictions** : Les vérifications côté serveur restent inchangées
3. **Compatibilité** : Peut nécessiter des mises à jour si Discord change son interface

## 🆘 Support

Si vous rencontrez des problèmes :
1. Vérifiez que votre date est au bon format
2. Consultez la console Discord (Ctrl+Shift+I) pour les erreurs
3. Essayez de désactiver puis réactiver le plugin
4. Redémarrez complètement Discord

---

**Dernière mise à jour :** Version 1.0.0
