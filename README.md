# 🩺 DiabSmart

[English Version](#english-version) | [Version Française](#version-française)

---

## English Version

**DiabSmart** is an intelligent web application designed to help patients monitor and understand their diabetes. By combining the power of artificial intelligence (Mistral AI via n8n) and optical character recognition (OCR), the application instantly interprets blood test results, displays tracking curves, and lets users chat with a virtual medical assistant.

---

### 🚀 How to Install and Run the Application

#### 1. Prerequisites
Ensure you have installed:
* **Node.js** (version 18 or higher recommended)
* **n8n** (to run the workflows in the background)

#### 2. Download and Installation
1. Place the project folder in your workspace.
2. Open a terminal in the project directory and run the following command to install dependencies:
   ```bash
   npm install
   ```

#### 3. Importing the n8n Workflow
The `./n8n` directory contains the configuration file needed for the AI server:
1. Start your local n8n server (via command line: `n8n start`).
2. Open the n8n configuration interface in your browser (usually at `http://localhost:5678`).
3. Create a new empty workflow.
4. Click on the top-right menu, select **Import from File**, and choose the project file: [secccccc (1).json](./n8n/secccccc%20(1).json).
5. Activate the workflow by toggling the button in the top right to **ON** (Green).

#### 4. Running the Application
In your project terminal, start the application's development server:
```bash
npm run dev
```
The application will open in your browser at `http://localhost:5173`.

---

### 📖 User Guide (Step-by-Step)

#### Step 1: Connecting to the Platform
Upon opening, you can choose between three access options:
* **Continue as Guest**: Fast access without creating an account. Your data remains local and is erased as soon as you end the session.
* **Log In / Create an Account**: Allows you to permanently save your medical analyses and chat history.

#### Step 2: Analyzing Your Blood Test (Analysis Tab)
1. Go to the **Analyse** (Analysis) tab.
2. Drag-and-drop or select the photo or PDF document of your blood test.
3. Click on **Lancer l'analyse IA** (Launch AI Analysis).
4. Wait a few seconds: the system extracts your key indicators (Glucose, HbA1c, Cholesterol) and provides an automatic diagnosis with personalized nutritional advice from the AI.

#### Step 3: Monitoring Your Indicators (Dashboard Tab)
*(Only accessible for registered user accounts)*
* Go to the **Tableau de Bord** (Dashboard) tab.
* Visualize the evolution of your glucose and HbA1c levels over time with interactive charts to monitor the impact of your lifestyle changes over the months.

#### Step 4: Chatting with the Assistant (Chat Tab)
Go to the **Discussion** (Chat) tab to ask questions to the artificial intelligence.

##### 🛡️ Chat Access Rules:
* **If you are a Guest (`guest`)**: You must upload a blood test in the **Analyse** tab before you can send messages to the chat.
* **If you are a Logged-in User (`user`)**:
  * If you have a chat history (listed in the left sidebar), you can chat freely at any time, even without re-uploading an analysis.
  * If this is your first time using the app (no history and no analysis uploaded), the chat will ask you to add a medical analysis first so it can answer your questions with proper context.

---

### ⚠️ Medical Disclaimer
DiabSmart is an educational and monitoring tool. The automatic diagnostics, information, and nutritional advice provided do not replace professional medical advice, diagnosis, or treatment from a doctor or qualified healthcare professional.

---

## Version Française

**DiabSmart** est une application web intelligente conçue pour accompagner les patients dans le suivi et la compréhension de leur diabète. En associant la puissance de l'intelligence artificielle (Mistral AI via n8n) et de l'analyse automatique (OCR), l'application permet d'interpréter instantanément les bilans sanguins, d'afficher des courbes de suivi et d'échanger avec un assistant médical virtuel.

---

### 🚀 Comment installer et lancer l'application

#### 1. Prérequis
Assurez-vous d'avoir installé :
* **Node.js** (version 18 ou supérieure recommandée)
* **n8n** (pour exécuter les workflows en arrière-plan)

#### 2. Téléchargement et installation
1. Récupérez le dossier du projet dans votre espace de travail.
2. Ouvrez un terminal dans le dossier du projet et exécutez la commande suivante pour installer les dépendances :
   ```bash
   npm install
   ```

#### 3. Importation du Workflow n8n
Le dossier `./n8n` contient le fichier de configuration nécessaire pour le serveur d'intelligence artificielle :
1. Démarrez votre serveur n8n local (en ligne de commande : `n8n start`).
2. Ouvrez l'interface de configuration n8n dans votre navigateur (généralement à l'adresse `http://localhost:5678`).
3. Créez un nouveau workflow vide.
4. Cliquez sur le menu en haut à droite, choisissez **Import from File** et sélectionnez le fichier du projet : [secccccc (1).json](./n8n/secccccc%20(1).json).
5. Activez le workflow en basculant le bouton en haut à droite sur **ON** (Vert).

#### 4. Lancement de l'application
Dans votre terminal de projet, démarrez le serveur d'affichage de l'application :
```bash
npm run dev
```
L'application s'ouvre alors dans votre navigateur à l'adresse `http://localhost:5173`.

---

### 📖 Guide d'utilisation (Pas-à-pas)

#### Étape 1 : Connexion à la plateforme
Dès l'ouverture, vous avez le choix entre trois parcours d'accès :
* **Continuer en tant qu'invité** : Accès rapide sans création de compte. Vos données restent locales et sont effacées dès que vous quittez la session.
* **Se connecter / Créer un compte** : Permet de sauvegarder de façon permanente vos analyses médicales et vos historiques de discussions.

#### Étape 2 : Analyse de votre bilan sanguin (Onglet Analyse)
1. Rendez-vous sur l'onglet **Analyse**.
2. Glissez-déposez ou sélectionnez la photo ou le document PDF de votre bilan sanguin.
3. Cliquez sur **Lancer l'analyse IA**.
4. Patientez quelques secondes : le système extrait vos indicateurs clés (Glycémie, HbA1c, Cholestérol) et propose un diagnostic automatique avec des conseils nutritionnels personnalisés de l'IA.

#### Étape 3 : Suivi de vos indicateurs (Onglet Tableau de Bord)
*(Uniquement accessible pour les comptes utilisateurs enregistrés)*
* Rendez-vous sur l'onglet **Tableau de Bord**.
* Visualisez en temps réel l'évolution de vos taux de glycémie et d'HbA1c sous forme de graphiques interactifs afin de surveiller l'impact de vos efforts au fil des mois.

#### Étape 4 : Échanger avec l'Assistant (Onglet Discussion)
Rendez-vous sur l'onglet **Discussion** pour poser vos questions à l'intelligence artificielle.

##### 🛡️ Règles d'accès au chat :
* **Si vous êtes Invité (`guest`)** : Vous devez impérativement téléverser votre bilan sanguin dans l'onglet **Analyse** avant de pouvoir envoyer des messages au chat.
* **Si vous êtes Utilisateur Connecté (`user`)** :
  * Si vous avez déjà discuté par le passé (historique présent dans la barre latérale gauche), vous pouvez continuer la discussion librement à tout moment, même sans ré-uploader d'analyse.
  * Si c'est votre toute première fois sur l'application (aucun historique et aucune analyse téléversée), le chat vous demandera d'ajouter d'abord une analyse médicale afin de pouvoir vous répondre de façon personnalisée.

---

## ⚠️ Avertissement Légal / Disclaimer
DiabSmart est un outil éducatif et d'accompagnement. Les informations, diagnostics automatiques et recommandations nutritionnelles fournis ne remplacent en aucun cas un avis, un diagnostic ou un traitement médical dispensé par un médecin ou un professionnel de santé qualifié.
