document.addEventListener("DOMContentLoaded", () => {

	// COMPTE À REBOURS
	function createCountdown(dateFin) {

		const fin = new Date(dateFin).getTime();

		const JOUR = 1000 * 60 * 60 * 24;

		// ===== PALIERS =====
		// Du plus loin au plus proche de l'échéance.
		const paliers = [
			{ classe: "too-early", avant: Infinity },
			{ classe: "early", avant: 330 }, // jours
			{ classe: "mid", avant: 215 }, // jours
			{ classe: "late", avant: 60 }, // jours
			{ classe: "too-late", avant: 15 }, // jours
			{ classe: "now", avant: 1 }, // jour
		];

		// Liste de toutes les classes possibles, extraite du tableau des paliers :
		const toutesLesClasses = paliers.map(p => p.classe);
		// L'élément HTML sur lequel on ajoute/retire les classes (<span class="car">)
		const car = document.querySelector(".car");
		// Mémorise le palier en cours, pour pouvoir le renvoyer à la fin de createCountdown
		let etatActuel;

		// Détermine dans quel palier on se trouve, selon le temps restant (distance, en millisecondes)
		function getEtat(distance) {
			// On part du premier palier ("too-early") : c'est la valeur par défaut
			let etat = paliers[0].classe;
			// On parcourt les paliers, du plus loin au plus proche de l'échéance
			for (const p of paliers) {
				// Si le temps restant est inférieur ou égal au seuil du palier, alors on retient celui-ci
				if (distance <= p.avant * JOUR) etat = p.classe;
			}
			return etat;
		}

		// Ici on applique le bon état sur le compte à rebours
		function mettreAJourEtat(distance) {
			// On demande à quel pallier correspond le temps restant
			const etat = getEtat(distance);
			// Condition pour éviter de demander toutes les secondes
			if (!car.classList.contains(etat)) {
				// On retires les classes
				car.classList.remove(...toutesLesClasses);
				// C'est ICI que la classe est ajouté.
				car.classList.add(etat);
			}
			etatActuel = etat;
			return etat;
		}


		// ===== COMPTE À REBOURS =====
		// Cette fonction calcule et affiche le temps restant
		function mettreAJour() {
			const distance = Math.max(fin - Date.now(), 0);

			// Met à jour la classe sur .car selon l'avancée
			mettreAJourEtat(distance);

			// Calcule du temps restant
			const jours = Math.floor(distance / (1000 * 60 * 60 * 24));
			const heures = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
			const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
			const secondes = Math.floor((distance % (1000 * 60)) / 1000);

			// Remplacer les éléments dans le HTML
			document.getElementById("days").innerHTML = String(jours).padStart(2, "0");
			document.getElementById("hours").innerHTML = String(heures).padStart(2, "0");
			document.getElementById("min").innerHTML = String(minutes).padStart(2, "0");
			document.getElementById("sec").innerHTML = String(secondes).padStart(2, "0");

			// Quand on arrive à zéro, on arrête le minuteur
			if (distance === 0) {
				clearInterval(minuteur);
			}
		}

		// On lance le minuteur (répétition chaque seconde)...
		const minuteur = setInterval(mettreAJour, 1000);

		// et on affiche tout de suite, sans attendre la première seconde
		mettreAJour();

		// On renvoie l'état au chargement, pour choisir la phrase de conseil
		return etatActuel;
	}
	const etatAuChargement = createCountdown("2027-08-04T08:00:00+02:00");

	// Fonction pour randomiser un élément
	function getRandomItem(array) {
		return array[Math.floor(Math.random() * array.length)];
	}

	// Chargement du JSON
	fetch("asset/conseils.json")
		.then(res => {
			if (!res.ok) {
				throw new Error(`HTTP error : ${res.status}`);
			}
			return res.json();
		})
		.then(data => {
			// ÉTAT ACTUEL
			// Récupéré automatiquement depuis le compte à rebours
			const currentState = etatAuChargement;
			// Version en dur pour test
			// const currentState = "now";


			// Récupération du tableau de phrases correspondant à l’état
			const phrases = data.bloc[currentState];

			// Sécurité : on vérifie que le tableau existe bien
			if (!Array.isArray(phrases)) {
				console.warn(`Aucune phrase pour l’état : ${currentState}`);
				return;
			}

			// Sélection d’une phrase aléatoire
			const randomPhrase = getRandomItem(phrases);

			// Injection de la phrase dans le HTML
			document.querySelectorAll(".AllTxt").forEach(txt => {
				txt.innerHTML = randomPhrase;
			});

		})
		.catch(err => {
			// Gestion des erreurs (JSON manquant, mal formé, etc.)
			console.error("Erreur lors du chargement du JSON :", err);
		});

});
