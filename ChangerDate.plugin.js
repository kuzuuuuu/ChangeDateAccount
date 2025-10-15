/**
 * @name ChangerDate
 * @author Slowz
 * @description Modifie l'affichage de la date d'adhésion des membres dans Discord
 * @version 1.0.0
 * @authorId 1418985349853610068
 * @website https://github.com/kuzuuuuu/ChangeDateAccount
 * @source https://github.com/kuzuuuuu/ChangeDateAccount
 */

module.exports = (() => {
    const config = {
        info: {
            name: "ChangerDate",
            authors: [
                {
                    name: "datagouv",
                    discord_id: "1418985349853610068",
                    github_username: ""
                }
            ],
            version: "2.0.0",
            description: "Modifie l'affichage de la date d'adhésion des membres dans Discord avec synchronisation entre utilisateurs",
            github: "https://github.com/kuzuuuuu/ChangeDateAccount",
            github_raw: "https://raw.githubusercontent.com/kuzuuuuu/ChangeDateAccount/main/ChangerDate.plugin.js"
        },
        changelog: [
            {
                title: "Initial Release",
                type: "added",
                items: [
                    "Modification de la date d'adhésion des membres",
                    "Interface de configuration pour définir la date personnalisée"
                ]
            }
        ],
        defaultConfig: [
            {
                type: "category",
                id: "settings",
                name: "Paramètres",
                collapsible: true,
                shown: true,
                settings: [
                    {
                        type: "textbox",
                        id: "customDate",
                        name: "Date personnalisée",
                        note: "Format: YYYY-MM-DD (ex: 2025-09-20)",
                        value: "2025-09-20"
                    },
                    {
                        type: "switch",
                        id: "enablePlugin",
                        name: "Activer le plugin",
                        note: "Active ou désactive la modification de la date",
                        value: true
                    },
                    {
                        type: "textbox",
                        id: "gistId",
                        name: "GitHub Gist ID (optionnel)",
                        note: "ID du Gist pour synchroniser les dates entre utilisateurs. Laissez vide pour utiliser le Gist par défaut.",
                        value: ""
                    },
                    {
                        type: "switch",
                        id: "shareMyDate",
                        name: "Partager ma date avec les autres",
                        note: "Permet aux autres utilisateurs du plugin de voir votre date personnalisée",
                        value: true
                    }
                ]
            }
        ]
    };

    return !global.ZeresPluginLibrary ? class {
        constructor() { this._config = config; }
        getName() { return config.info.name; }
        getAuthor() { return config.info.authors.map(a => a.name).join(", "); }
        getDescription() { return config.info.description; }
        getVersion() { return config.info.version; }
        
        load() {
            BdApi.showConfirmationModal(
                "Bibliothèque manquante",
                `La bibliothèque ZeresPluginLibrary requise pour ${config.info.name} est manquante. Cliquez sur "Télécharger maintenant" pour l'installer.`,
                {
                    confirmText: "Télécharger maintenant",
                    cancelText: "Annuler",
                    onConfirm: () => {
                        require("request").get(
                            "https://rauenzi.github.io/BDPluginLibrary/release/0PluginLibrary.plugin.js",
                            async (error, response, body) => {
                                if (error) {
                                    return BdApi.showToast("Erreur lors du téléchargement de ZeresPluginLibrary", { type: "error" });
                                }
                                await new Promise(r => require("fs").writeFile(
                                    require("path").join(BdApi.Plugins.folder, "0PluginLibrary.plugin.js"),
                                    body,
                                    r
                                ));
                            }
                        );
                    }
                }
            );
        }
        
        start() { }
        stop() { }
    } : (([Plugin, Api]) => {
        const plugin = (Plugin, Library) => {
            const { Patcher, WebpackModules, DiscordModules, Settings } = Library;
            const { React } = DiscordModules;

            return class ChangerDate extends Plugin {
                constructor() {
                    super();
                    this.defaultSettings = {
                        customDate: "2015-01-01",  // DATE PAR DÉFAUT - CHANGEZ ICI
                        enablePlugin: true,
                        gistId: "",
                        shareMyDate: true
                    };
                    // Charger les paramètres immédiatement
                    this.settings = BdApi.loadData(config.info.name, "settings") || this.defaultSettings;
                    // Cache des dates partagées
                    this.sharedDates = {};
                    this.lastSync = 0;
                    // URL du Gist par défaut pour la synchronisation des dates
                    this.defaultGistId = "e23ce8cdaa2908070325cee86fe62dab";
                }

                onStart() {
                    BdApi.showToast(`${this.getName()} v${this.getVersion()} démarré`, { type: "success" });
                    this.patchUserProfile();
                    this.startObserver();
                    // Synchroniser les dates au démarrage
                    this.syncSharedDates();
                    // Synchroniser toutes les 5 minutes
                    this.syncInterval = setInterval(() => this.syncSharedDates(), 5 * 60 * 1000);
                }

                onStop() {
                    Patcher.unpatchAll();
                    if (this.observer) {
                        this.observer.disconnect();
                    }
                    if (this.syncInterval) {
                        clearInterval(this.syncInterval);
                    }
                    if (this.checkInterval) {
                        clearInterval(this.checkInterval);
                    }
                    BdApi.showToast(`${this.getName()} arrêté`, { type: "info" });
                }

                getSettingsPanel() {
                    try {
                        // S'assurer que les paramètres sont chargés
                        if (!this.settings) {
                            this.settings = BdApi.loadData(config.info.name, "settings") || this.defaultSettings;
                        }
                        
                        // Créer un wrapper pour le panneau personnalisé
                        const wrapper = document.createElement("div");
                        wrapper.style.padding = "20px";
                        wrapper.style.color = "var(--text-normal)";
                        
                        // Titre
                        const title = document.createElement("h2");
                        title.textContent = "Configuration de la date";
                        title.style.marginBottom = "20px";
                        title.style.color = "var(--header-primary)";
                        wrapper.appendChild(title);
                        
                        // Section pour le champ de date
                        const dateSection = document.createElement("div");
                        dateSection.style.marginBottom = "20px";
                        
                        const dateLabel = document.createElement("label");
                        dateLabel.textContent = "Date d'adhésion personnalisée";
                        dateLabel.style.display = "block";
                        dateLabel.style.marginBottom = "8px";
                        dateLabel.style.fontWeight = "600";
                        dateSection.appendChild(dateLabel);
                        
                        const dateNote = document.createElement("div");
                        dateNote.textContent = "Sélectionnez la date que vous souhaitez afficher";
                        dateNote.style.fontSize = "12px";
                        dateNote.style.color = "var(--text-muted)";
                        dateNote.style.marginBottom = "10px";
                        dateSection.appendChild(dateNote);
                        
                        const dateInput = document.createElement("input");
                        dateInput.type = "date";
                        dateInput.value = this.settings.customDate;
                        dateInput.style.width = "100%";
                        dateInput.style.padding = "10px";
                        dateInput.style.backgroundColor = "var(--input-background)";
                        dateInput.style.border = "1px solid var(--input-border)";
                        dateInput.style.borderRadius = "4px";
                        dateInput.style.color = "var(--text-normal)";
                        dateInput.style.fontSize = "14px";
                        dateInput.addEventListener("change", (e) => {
                            this.settings.customDate = e.target.value;
                            this.saveSettings();
                            const formattedDate = new Date(e.target.value).toLocaleDateString('fr-FR', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric'
                            });
                            BdApi.showToast(`✅ Date changée: ${formattedDate}`, { type: "success" });
                        });
                        dateSection.appendChild(dateInput);
                        wrapper.appendChild(dateSection);
                        
                        // Section pour le switch
                        const switchSection = document.createElement("div");
                        switchSection.style.marginBottom = "20px";
                        switchSection.style.display = "flex";
                        switchSection.style.alignItems = "center";
                        switchSection.style.justifyContent = "space-between";
                        switchSection.style.padding = "15px";
                        switchSection.style.backgroundColor = "var(--background-secondary)";
                        switchSection.style.borderRadius = "8px";
                        
                        const switchLabel = document.createElement("div");
                        const switchTitle = document.createElement("div");
                        switchTitle.textContent = "Activer le plugin";
                        switchTitle.style.fontWeight = "600";
                        switchTitle.style.marginBottom = "4px";
                        switchLabel.appendChild(switchTitle);
                        
                        const switchNote = document.createElement("div");
                        switchNote.textContent = "Active ou désactive la modification de la date d'adhésion";
                        switchNote.style.fontSize = "12px";
                        switchNote.style.color = "var(--text-muted)";
                        switchLabel.appendChild(switchNote);
                        
                        const switchInput = document.createElement("input");
                        switchInput.type = "checkbox";
                        switchInput.checked = this.settings.enablePlugin;
                        switchInput.style.width = "40px";
                        switchInput.style.height = "20px";
                        switchInput.style.cursor = "pointer";
                        switchInput.addEventListener("change", (e) => {
                            this.settings.enablePlugin = e.target.checked;
                            this.saveSettings();
                            BdApi.showToast(
                                e.target.checked ? "✅ Plugin activé" : "⏸️ Plugin désactivé",
                                { type: "info" }
                            );
                        });
                        
                        switchSection.appendChild(switchLabel);
                        switchSection.appendChild(switchInput);
                        wrapper.appendChild(switchSection);
                        
                        // Ajouter un bouton de test
                        const testButtonContainer = document.createElement("div");
                        testButtonContainer.style.marginTop = "20px";
                        
                        const testButton = document.createElement("button");
                        testButton.textContent = "🧪 Tester la date sélectionnée";
                        testButton.className = "bd-button bd-button-filled";
                        testButton.style.marginRight = "10px";
                        testButton.onclick = () => {
                        const date = new Date(this.settings.customDate);
                        const formattedDate = date.toLocaleDateString('fr-FR', { 
                            weekday: 'long',
                            year: 'numeric', 
                            month: 'long', 
                            day: 'numeric' 
                        });
                        BdApi.showToast(
                            `📅 Date configurée: ${formattedDate}`,
                            { type: "info", timeout: 5000 }
                        );
                        };
                        testButtonContainer.appendChild(testButton);
                        wrapper.appendChild(testButtonContainer);
                        
                        // Ajouter des informations d'aide
                        const infoBox = document.createElement("div");
                        infoBox.style.marginTop = "20px";
                        infoBox.style.padding = "15px";
                        infoBox.style.backgroundColor = "var(--background-secondary)";
                        infoBox.style.borderRadius = "8px";
                        infoBox.style.fontSize = "13px";
                        infoBox.style.lineHeight = "1.6";
                        infoBox.style.color = "var(--text-normal)";
                        infoBox.innerHTML = `
                        <strong style="color: var(--header-primary);">ℹ️ Comment utiliser:</strong><br><br>
                        <strong>1.</strong> Cliquez sur le champ de date pour ouvrir le calendrier<br>
                        <strong>2.</strong> Sélectionnez la date souhaitée<br>
                        <strong>3.</strong> Activez le plugin avec le bouton ci-dessus<br>
                        <strong>4.</strong> Ouvrez un profil utilisateur pour voir la modification<br>
                        <br>
                        <strong style="color: var(--text-warning);">⚠️ Note:</strong> Rechargez Discord (Ctrl+R) si les changements ne s'appliquent pas.
                        `;
                        wrapper.appendChild(infoBox);
                        
                        return wrapper;
                    } catch (error) {
                        console.error("Erreur lors de la création du panneau de paramètres:", error);
                        const errorDiv = document.createElement("div");
                        errorDiv.style.padding = "20px";
                        errorDiv.style.color = "red";
                        errorDiv.textContent = `Erreur: ${error.message}`;
                        return errorDiv;
                    }
                }

                patchUserProfile() {
                    try {
                        // Patch du UserStore pour modifier les données utilisateur
                        const UserStore = WebpackModules.getByProps("getCurrentUser", "getUser");
                        const GuildMemberStore = WebpackModules.getByProps("getMember", "getMembers");
                        
                        if (GuildMemberStore && UserStore) {
                            Patcher.after(GuildMemberStore, "getMember", (_, args, returnValue) => {
                                if (!this.settings.enablePlugin || !returnValue) return returnValue;
                                
                                // Récupérer l'ID de l'utilisateur actuel
                                const currentUser = UserStore.getCurrentUser();
                                if (!currentUser) return returnValue;
                                
                                const [guildId, userId] = args;
                                
                                // Vérifier si c'est le profil de l'utilisateur actuel
                                if (userId === currentUser.id && this.settings.shareMyDate) {
                                    // Afficher ma date personnalisée sur mon profil
                                    const customDate = this.settings.customDate + "T00:00:00.000Z";
                                    return {
                                        ...returnValue,
                                        joinedAt: customDate
                                    };
                                } else if (this.sharedDates[userId]) {
                                    // Afficher la date partagée par cet utilisateur s'il utilise le plugin
                                    const sharedDate = this.sharedDates[userId] + "T00:00:00.000Z";
                                    return {
                                        ...returnValue,
                                        joinedAt: sharedDate
                                    };
                                }
                                
                                return returnValue;
                            });
                            
                            console.log("✅ GuildMemberStore patché");
                        }
                        
                        // Patch du module qui affiche les dates dans le profil
                        const MemberSinceModule = WebpackModules.getModule(m => 
                            m?.default?.toString?.().includes("MEMBER_SINCE")
                        );
                        
                        if (MemberSinceModule) {
                            Patcher.after(MemberSinceModule, "default", (_, args, returnValue) => {
                                if (!this.settings.enablePlugin) return returnValue;
                                
                                try {
                                    const customDate = new Date(this.settings.customDate + "T00:00:00Z");
                                    this.modifyDateInComponent(returnValue, customDate);
                                } catch (error) {
                                    console.error("Erreur modification date:", error);
                                }
                                
                                return returnValue;
                            });
                            
                            console.log("✅ MemberSinceModule patché");
                        }
                        
                        BdApi.showToast("✅ Modules patchés avec succès", { type: "success" });
                        
                    } catch (error) {
                        console.error("Erreur lors du patch UserProfile:", error);
                        BdApi.showToast("⚠️ Erreur lors du patch - voir console", { type: "error" });
                    }
                }


                startObserver() {
                    // Observer pour détecter les changements dans le DOM
                    let timeout;
                    this.observer = new MutationObserver((mutations) => {
                        if (!this.settings.enablePlugin) return;
                        
                        // Vérifier si les mutations contiennent "Member Since"
                        let shouldReplace = false;
                        for (const mutation of mutations) {
                            if (mutation.addedNodes.length > 0) {
                                mutation.addedNodes.forEach(node => {
                                    if (node.nodeType === 1 && node.textContent && node.textContent.includes('Member Since')) {
                                        shouldReplace = true;
                                    }
                                });
                            }
                        }
                        
                        if (shouldReplace) {
                            // Debounce pour éviter trop d'exécutions
                            clearTimeout(timeout);
                            timeout = setTimeout(() => {
                                this.replaceMemberSinceDate();
                            }, 100);
                        }
                    });
                    
                    this.observer.observe(document.body, {
                        childList: true,
                        subtree: true
                    });
                    
                    // Exécuter immédiatement et après plusieurs délais
                    this.replaceMemberSinceDate();
                    setTimeout(() => this.replaceMemberSinceDate(), 100);
                    setTimeout(() => this.replaceMemberSinceDate(), 300);
                    setTimeout(() => this.replaceMemberSinceDate(), 500);
                    setTimeout(() => this.replaceMemberSinceDate(), 1000);
                    setTimeout(() => this.replaceMemberSinceDate(), 2000);
                    setTimeout(() => this.replaceMemberSinceDate(), 3000);
                    
                    // Ajouter un intervalle pour vérifier TRÈS régulièrement
                    this.checkInterval = setInterval(() => {
                        this.replaceMemberSinceDate();
                    }, 1000); // Toutes les 1 seconde
                }
                
                replaceMemberSinceDate() {
                    if (!this.settings.enablePlugin) return;
                    
                    try {
                        // Récupérer mon ID utilisateur
                        const UserStore = BdApi.Webpack.getModule(m => m.getCurrentUser && m.getUser);
                        if (!UserStore) return;
                        
                        const currentUser = UserStore.getCurrentUser();
                        if (!currentUser) return;
                        
                        const myUserId = currentUser.id;
                        
                        // Ma date personnalisée formatée
                        const customDate = new Date(this.settings.customDate);
                        const formattedDate = customDate.toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                        });
                        
                        // Trouver tous les éléments contenant "Member Since"
                        const allElements = Array.from(document.querySelectorAll('*'));
                        const memberSinceElements = allElements.filter(el => 
                            el.textContent && el.textContent.includes('Member Since')
                        );
                        
                        if (memberSinceElements.length === 0) {
                            return; // Pas de "Member Since" visible
                        }
                        
                        let replaced = 0;
                        const datePattern = /([A-Z][a-z]{2,})\s+(\d{1,2}),\s+(\d{4})/g;
                        
                        memberSinceElements.forEach(element => {
                            // Chercher l'avatar dans cet élément ou ses parents
                            let container = element;
                            let profileUserId = null;
                            
                            // Remonter jusqu'à 25 niveaux pour trouver l'avatar
                            for (let i = 0; i < 25 && container; i++) {
                                const avatar = container.querySelector('img[src*="/avatars/"]');
                                if (avatar && avatar.src) {
                                    const match = avatar.src.match(/\/avatars\/(\d+)\//);
                                    if (match) {
                                        profileUserId = match[1];
                                        break; // On a trouvé un avatar, on arrête
                                    }
                                }
                                container = container.parentElement;
                            }
                            
                            if (!profileUserId) {
                                return; // Pas d'avatar trouvé, on ignore
                            }
                            
                            // UNIQUEMENT MON PROFIL
                            let isMyProfile = (profileUserId === myUserId);
                            
                            if (!isMyProfile) {
                                return; // Pas mon profil, on ignore
                            }
                            
                            // C'est mon profil, on remplace la date
                            const walker = document.createTreeWalker(
                                element,
                                NodeFilter.SHOW_TEXT,
                                null,
                                false
                            );
                            
                            let node;
                            while (node = walker.nextNode()) {
                                const oldText = node.textContent;
                                const newText = oldText.replace(datePattern, formattedDate);
                                
                                if (oldText !== newText) {
                                    node.textContent = newText;
                                    console.log(`✅ Date changée sur VOTRE profil: "${oldText}" → "${newText}"`);
                                    replaced++;
                                }
                            }
                        });
                        
                        if (replaced > 0) {
                            console.log(`✨ ${replaced} date(s) remplacée(s) sur VOTRE profil par ${formattedDate}`);
                        }
                        
                    } catch (error) {
                        console.error("❌ Erreur:", error);
                    }
                }

                modifyDateInComponent(component, customDate) {
                    if (!component) return;

                    // Parcours récursif des props pour trouver et modifier les dates
                    if (component.props) {
                        if (component.props.joinedAt) {
                            component.props.joinedAt = customDate.toISOString();
                        }
                        
                        if (component.props.children) {
                            if (Array.isArray(component.props.children)) {
                                component.props.children.forEach(child => 
                                    this.modifyDateInComponent(child, customDate)
                                );
                            } else {
                                this.modifyDateInComponent(component.props.children, customDate);
                            }
                        }
                    }
                }

                async syncSharedDates() {
                    try {
                        const UserStore = BdApi.Webpack.getModule(m => m.getCurrentUser && m.getUser);
                        if (!UserStore) return;
                        
                        const currentUser = UserStore.getCurrentUser();
                        if (!currentUser) return;
                        
                        // Utiliser le Gist configuré ou le Gist par défaut
                        const gistId = this.settings.gistId || this.defaultGistId;
                        
                        if (!gistId || gistId === "votre_gist_id_ici") {
                            console.log("⚠️ Aucun Gist configuré pour la synchronisation");
                            return;
                        }
                        
                        // Récupérer les données du Gist
                        const response = await fetch(`https://api.github.com/gists/${gistId}`);
                        if (!response.ok) {
                            console.error("Erreur lors de la récupération du Gist:", response.status);
                            return;
                        }
                        
                        const gistData = await response.json();
                        const fileContent = gistData.files["shared-dates.json"];
                        
                        if (fileContent && fileContent.content) {
                            const sharedData = JSON.parse(fileContent.content);
                            this.sharedDates = sharedData.dates || {};
                            this.lastSync = Date.now();
                            
                            console.log(`✅ ${Object.keys(this.sharedDates).length} dates synchronisées`);
                            
                            // Si l'utilisateur partage sa date, l'ajouter/mettre à jour
                            if (this.settings.shareMyDate) {
                                await this.uploadMyDate(currentUser.id);
                            }
                        }
                    } catch (error) {
                        console.error("Erreur lors de la synchronisation:", error);
                    }
                }

                async uploadMyDate(userId) {
                    try {
                        // Note: Cette fonction nécessite un token GitHub avec permissions gist
                        // Pour simplifier, on utilise une approche read-only
                        // Les utilisateurs devront partager leurs dates via un formulaire web séparé
                        
                        console.log("📤 Pour partager votre date, visitez: [URL_DU_FORMULAIRE]");
                        console.log(`Votre ID: ${userId}, Votre date: ${this.settings.customDate}`);
                        
                        // Stocker localement pour affichage
                        this.sharedDates[userId] = this.settings.customDate;
                    } catch (error) {
                        console.error("Erreur lors de l'upload:", error);
                    }
                }

                saveSettings() {
                    BdApi.saveData(config.info.name, "settings", this.settings);
                    BdApi.showToast("Paramètres sauvegardés", { type: "success" });
                    
                    // Synchroniser après sauvegarde si le partage est activé
                    if (this.settings.shareMyDate) {
                        const UserStore = BdApi.Webpack.getModule(m => m.getCurrentUser && m.getUser);
                        if (UserStore) {
                            const currentUser = UserStore.getCurrentUser();
                            if (currentUser) {
                                this.uploadMyDate(currentUser.id);
                            }
                        }
                    }
                }

                loadSettings() {
                    this.settings = BdApi.loadData(config.info.name, "settings") || this.defaultSettings;
                }
            };
        };
        
        return plugin(Plugin, Api);
    })(global.ZeresPluginLibrary.buildPlugin(config));
})();
