# 📝 Instructions d'utilisation - ChangerDate Plugin

## ✅ Configuration terminée !

Le plugin est maintenant configuré avec :
- **Date par défaut** : 1er janvier 2015 (Jan 1, 2015)
- **Vérification** : Toutes les 1 seconde
- **Mode** : Ultra-agressif (remplace TOUTES les dates près de "Member Since")

## 🚀 Pour utiliser le plugin

### 1. Installer le plugin
1. Copiez `ChangerDate.plugin.js` dans le dossier des plugins BetterDiscord
2. Allez dans Discord > Paramètres > Plugins
3. Activez "ChangerDate"

### 2. Changer la date (optionnel)
Si vous voulez une autre date que "Jan 1, 2015" :

**Méthode 1 : Via les paramètres**
1. Cliquez sur ⚙️ à côté du plugin
2. Changez la date dans le calendrier
3. Sauvegardez

**Méthode 2 : Directement dans le code**
1. Ouvrez `ChangerDate.plugin.js`
2. Ligne 122, changez :
   ```javascript
   customDate: "2015-01-01",  // DATE PAR DÉFAUT - CHANGEZ ICI
   ```
3. Format : `YYYY-MM-DD` (ex: `2010-05-20`)
4. Sauvegardez et rechargez Discord (Ctrl+R)

### 3. Vérifier que ça fonctionne
1. Ouvrez votre profil utilisateur
2. Regardez "Member Since"
3. La date devrait changer automatiquement en 1-3 secondes
4. Ouvrez la console (Ctrl+Shift+I) pour voir les logs

## 🔧 Dépannage

### La date ne change pas
1. **Vérifiez que le plugin est activé**
   - Discord > Paramètres > Plugins > ChangerDate doit être ON

2. **Rechargez Discord**
   - Appuyez sur `Ctrl+R`

3. **Vérifiez les logs**
   - Ouvrez la console : `Ctrl+Shift+I`
   - Vous devriez voir : `✅ Date changée: ...`

4. **Redémarrez Discord complètement**
   - Fermez Discord complètement
   - Relancez-le

### Le plugin ne s'active pas
1. Vérifiez que BetterDiscord est installé
2. Vérifiez que ZeresPluginLibrary est installé
3. Le plugin devrait proposer de télécharger ZeresPluginLibrary automatiquement

## 📊 Logs dans la console

Quand le plugin fonctionne, vous verrez :
```
✅ Date changée: "Sep 20, 2025" → "Jan 1, 2015"
✨ 1 date(s) remplacée(s) par Jan 1, 2015
```

## ⚙️ Fonctionnalités

- ✅ Remplace automatiquement la date toutes les 1 seconde
- ✅ Détecte quand vous ouvrez un profil
- ✅ Fonctionne sur tous les types de profils Discord
- ✅ Logs détaillés dans la console

## 🎯 Dates suggérées

Quelques dates populaires :
- `2015-01-01` - Jan 1, 2015 (compte "ancien")
- `2016-05-13` - May 13, 2016 (lancement public Discord)
- `2010-01-01` - Jan 1, 2010 (très ancien)
- `2020-03-15` - Mar 15, 2020 (début COVID)

---

**Version** : 2.0.0
**Auteur** : datagouv
