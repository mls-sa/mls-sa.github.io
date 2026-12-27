/* =========================
   CHARGER LES DONNÉES JSON
========================= */
document.addEventListener("selectstart", function (e) { e.preventDefault(); });
document.getElementById("showMoreWrap").style.display = "none";

const container = document.getElementById("donnesContainer");
const STEP = 20;
let visibleCount = STEP;

let currentdata = [];
let listData = [];
let domItems = [];
let isDomFallback = false;

function extractDataFromDom() {
    if (!container) return [];

    const anchors = Array.from(container.querySelectorAll(":scope > a"));
    return anchors.map((anchor) => {
        const titleEl = anchor.querySelector("h3");
        const uniEl = anchor.querySelector(".university");
        const locEl = anchor.querySelector(".location");

        return {
            element: anchor,
            url: anchor.getAttribute("href") || "",
            title: (anchor.getAttribute("title") || (titleEl ? titleEl.textContent : "") || "").trim(),
            filter_university: (anchor.dataset.university || "").trim(),
            filter_ville: (anchor.dataset.city || anchor.dataset.ville || "").trim(),
            university: uniEl ? uniEl.textContent.trim() : "",
            ville: locEl ? locEl.textContent.trim() : ""
        };
    });
}

function renderDomItems(items, options = {}) {
    const { append = false, startIndex = 0 } = options;
    currentdata = items;

    const lenmastEl = document.getElementById("lenmast");
    if (lenmastEl) {
        lenmastEl.textContent = currentdata.length;
    }

    const matchedSet = new Set(currentdata.slice(0, visibleCount).map((item) => item.element));

    if (!append) {
        domItems.forEach((item) => {
            if (!item.element) return;
            item.element.style.display = matchedSet.has(item.element) ? "" : "none";
        });
    } else {
        currentdata.slice(startIndex, visibleCount).forEach((item) => {
            if (item.element) item.element.style.display = "";
        });
    }

    const adSlot = document.getElementById("inlineAdSlot");
    if (adSlot) adSlot.remove();
    insertInlineAdAfter(3);

    updateResultCount(currentdata.length);
    updateShowMoreButton();
}

async function loadData() {
    try {
        const response = await fetch("data.json");

        if (!response.ok) {
            throw new Error("Impossible de charger le fichier JSON");
        }

        const data = await response.json();
        listData = data.dataClass || [];
        isDomFallback = false;
        currentdata = listData;

        const lenmastEl = document.getElementById("lenmast");
        if (lenmastEl) {
            lenmastEl.textContent = currentdata.length;
        }

        if (container && container.children.length === 0) {
            displayData(listData);
        } else {
            updateResultCount(currentdata.length);
            updateShowMoreButton();
        }
    } catch (error) {
        console.error(error);

        // Fallback: استخراج البيانات من HTML الموجود مسبقاً في الصفحة
        domItems = extractDataFromDom();

        if (domItems.length > 0) {
            isDomFallback = true;
            listData = domItems;
            visibleCount = STEP;
            renderDomItems(domItems);
            return;
        }

        const noResults = document.getElementById("noResults");
        if (noResults && container && container.children.length === 0) {
            noResults.style.display = "block";
            const h3 = noResults.querySelector("h3");
            const p = noResults.querySelector("p");
            if (h3) h3.style.display = "none";
            if (p) p.textContent = "Impossible de charger les données pour le moment.";
        }
    }
}


/* =========================
   AFFICHER LES LICENCES
========================= */

function displayData(str, options = {}) {
    if (isDomFallback) {
        renderDomItems(str, options);
        return;
    }

    const { append = false, startIndex = 0 } = options;
    currentdata = str;

    const lenmastEl = document.getElementById("lenmast");
    if (lenmastEl) {
        lenmastEl.textContent = currentdata.length;
    }

    if (!append) {
        container.innerHTML = "";
    }

    if (currentdata.length === 0) {
        const noResults = document.getElementById("noResults");
        if (noResults) {
            const h3 = noResults.querySelector("h3");
            const p = noResults.querySelector("p");
            if (h3) {
                h3.style.display = "block";
                h3.textContent = "Aucune Donné trouvée";
            }
            if (p) {
                p.textContent = "Aucune donnée n'est disponible pour le moment.";
            }
        }
        updateResultCount(0);
        updateShowMoreButton();
        return;
    }

    const dataToDisplay = currentdata.slice(startIndex, visibleCount);

    dataToDisplay.forEach((dataClass) => {
        const card = document.createElement("a");
        card.href = dataClass.url;
        card.title = dataClass.title;
        card.dataset.university = dataClass.filter_university;
        card.dataset.city = dataClass.filter_ville;

        card.innerHTML = `
            <article class="donne-card">
                <div class="card-top">
                    <span class="category ${verifierDate(dataClass.limite_ins)}">
                        ${verifierDate(dataClass.limite_ins)}
                    </span>
                    <span class="deadline">
                        <svg width="16" height="16" viewBox="0 0 48 48" role="img" aria-label="Calendrier">
                            <use href="#ic-calendar"></use>
                        </svg> ${dataClass.public}
                    </span>
                </div>
                <img src="${dataClass.img}" alt="${dataClass.title}">
                <h3 dir="${dataClass.dire}">${dataClass.title}</h3>
                <p class="university">${"university" in dataClass ? dataClass.university : ""}</p>
                <p class="location">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <use href="#ic-map-pin"></use>
                    </svg>
                    ${dataClass.ville}
                </p>
                <div class="card-footer">
                    <span class="deadline">${dataClass.title_sec}</span>
                    <span>Détails →</span>
                </div>
            </article>
        `;

        container.appendChild(card);
    });

    insertInlineAdAfter(3);

    updateResultCount(currentdata.length);
    updateShowMoreButton();
}

/*----------------
   AD
----------------*/

function insertInlineAdAfter(indexAfter = 3) {
    if (!container || document.getElementById("inlineAdSlot")) return;

    const visibleCards = Array.from(container.querySelectorAll(":scope > a")).filter(
        (el) => el.style.display !== "none"
    );
    if (visibleCards.length <= indexAfter) return;

    const adBox = document.createElement("div");
    adBox.id = "inlineAdSlot";
    adBox.className = "ad-inline";
    adBox.innerHTML = `
        <ins class="adsbygoogle"
             style="display:block"
             data-ad-client="ca-pub-8154893121509925"
             data-ad-slot="XXXXXXXXXX"
             data-ad-format="fluid"
             data-full-width-responsive="true"></ins>
    `;

    visibleCards[indexAfter].insertAdjacentElement("afterend", adBox);

    try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (e) {
        console.error(e);
    }
}

/* =========================
   COMPTEUR
========================= */

function updateResultCount(count) {
    const resultCount = document.getElementById("resultCount");
    const noResults = document.getElementById("noResults");

    if (resultCount) {
        resultCount.textContent = `${count} résultat${count > 1 ? "s" : ""}`;
    }

    if (noResults) {
        noResults.style.display = count === 0 ? "block" : "none";
    }
}


/* =========================
   RECHERCHE & FILTRE
========================= */

const searchInput = document.getElementById("searchInput");
const universityFilter = document.getElementById("universityFilter");
const cityFilter = document.getElementById("cityFilter");

const len2El = document.getElementById("len2");
const len3El = document.getElementById("len3");
if (len2El && universityFilter) len2El.textContent = universityFilter.options.length - 1;
if (len3El && cityFilter) len3El.textContent = cityFilter.options.length - 1;

if (searchInput) searchInput.value = "";
if (universityFilter) universityFilter.value = "";
if (cityFilter) cityFilter.value = "";

function filterDonne() {
    const searchValue = (searchInput ? searchInput.value : "").toLowerCase().trim();
    const universityValue = universityFilter ? universityFilter.value : "";
    const cityValue = cityFilter ? cityFilter.value : "";

    const sourceData = isDomFallback ? domItems : listData;

    const filtered = sourceData.filter((dataClass) => {
        const title = (dataClass.title || "").toLowerCase();
        const matchesSearch = title.includes(searchValue);
        const matchesUniversity = universityValue === "" || dataClass.filter_university === universityValue;

        if (dataClass.filter_ville === "all") return matchesSearch && matchesUniversity;

        const filterCities = (dataClass.filter_ville || "").split(",").map((city) => city.trim());
        const matchesCity =
            cityValue === "" ||
            filterCities.some((value) => value === cityValue || (regions[value] || []).includes(cityValue));

        return matchesSearch && matchesUniversity && matchesCity;
    });

    visibleCount = STEP;
    displayData(filtered);
}


/* =========================
   EVENTS
========================= */

if (searchInput) searchInput.addEventListener("input", filterDonne);
if (universityFilter) universityFilter.addEventListener("change", filterDonne);
if (cityFilter) cityFilter.addEventListener("change", filterDonne);

/* =========================
   INITIALISATION
========================= */

loadData();


// verifierDate
function verifierDate(dateString) {
    if (!dateString) return "";
    if (/^[a-zA-Z]/.test(dateString)) return dateString;

    const [jour, mois, annee] = dateString.split("/");
    const dateLimite = new Date(annee, mois - 1, jour);
    const aujourdHui = new Date();

    aujourdHui.setHours(0, 0, 0, 0);
    dateLimite.setHours(0, 0, 0, 0);

    return aujourdHui <= dateLimite ? "disponible" : "indisponible";
}

/* ================================
   SHOW MORE
 ================================*/

function updateShowMoreButton() {
    const wrap = document.getElementById("showMoreWrap");
    const btn = document.getElementById("showMoreBtn");
    if (!wrap || !btn) return;

    const remaining = currentdata.length - visibleCount;
    if (remaining <= 0 || currentdata.length === 0) {
        wrap.style.display = "none";
        return;
    }

    const nextBatch = Math.min(STEP, remaining);
    wrap.style.display = "flex";
    btn.textContent = `Voir plus (+${nextBatch})`;
}

function showMore() {
    const previousCount = Math.max(
        visibleCount,
        isDomFallback
            ? container
                ? Array.from(container.querySelectorAll(":scope > a")).filter((el) => el.style.display !== "none").length
                : 0
            : container
                ? container.querySelectorAll(":scope > a").length
                : 0
    );
    visibleCount = Math.min(previousCount + STEP, currentdata.length);
    displayData(currentdata, { append: true, startIndex: previousCount });
}


/* ================================
   MOBILE MENU
 ================================*/

const menuBtn = document.getElementById("menuBtn");
const nav = document.querySelector(".nav");

if (menuBtn && nav) {
    menuBtn.addEventListener("click", () => {
        nav.classList.toggle("active");

        const closeIcon = document.getElementById("close");
        const menuIcon = document.getElementById("menu");

        if (nav.classList.contains("active")) {
            if (closeIcon) closeIcon.style.display = "block";
            if (menuIcon) menuIcon.style.display = "none";
        } else {
            if (menuIcon) menuIcon.style.display = "block";
            if (closeIcon) closeIcon.style.display = "none";
        }
    });
}

// Fermer le menu après avoir cliqué
document.querySelectorAll(".nav a").forEach((link) => {
    link.addEventListener("click", () => {
        if (!nav) return;
        nav.classList.remove("active");
        const closeIcon = document.getElementById("close");
        const menuIcon = document.getElementById("menu");
        if (menuIcon) menuIcon.style.display = "block";
        if (closeIcon) closeIcon.style.display = "none";
    });
});

const regions = {
  "Tanger-Tétouan-Al Hoceïma": [
    "Tanger", "Tétouan", "Al Hoceïma", "Chefchaouen", "Larache", "Ksar El Kébir",
    "Ouezzane", "Asilah", "M'diq", "Fnideq", "Martil", "Targuist", "Imzouren",
    "Bni Bouayach", "Oued Laou"
  ],
  "L'Oriental": [
    "Oujda", "Nador", "Berkane", "Taourirt", "Guercif", "Driouch", "Figuig",
    "Bouarfa", "Saïdia", "Zaïo", "El Aïoun Sidi Mellouk", "Ahfir", "Beni Ansar", "Selouane"
  ],
  "Fès-Meknès": [
    "Fès", "Meknès", "Ifrane", "Azrou", "Sefrou", "Taza", "Taounate", "Boulemane",
    "El Hajeb", "Missour", "Moulay Yacoub", "Outat El Haj", "El Menzel"
  ],
  "Rabat-Salé-Kénitra": [
    "Rabat", "Salé", "Kénitra", "Khémisset", "Tiflet", "Sidi Kacem", "Sidi Slimane",
    "Souk El Arbaa", "Rommani", "Skhirat", "Témara", "Aïn El Aouda"
  ],
  "Béni Mellal-Khénifra": [
    "Béni Mellal", "Khénifra", "Khouribga", "Fquih Ben Salah", "Azilal", "Kasba Tadla",
    "Oued Zem", "Bejaâd", "Demnate", "M'rirt", "Zaouiat Cheikh"
  ],
  "Casablanca-Settat": [
    "Casablanca", "Mohammedia", "El Jadida", "Settat", "Berrechid", "Benslimane",
    "Nouaceur", "Médiouna", "Azemmour", "Bir Jdid", "Had Soualem", "El Gara", "Sidi Bennour"
  ],
  "Marrakech-Safi": [
    "Marrakech", "Safi", "Essaouira", "El Kelaâ des Sraghna", "Chichaoua", "Ben Guerir",
    "Youssoufia", "Tahannaout", "Aït Ourir", "Amizmiz", "Tamansourt"
  ],
  "Drâa-Tafilalet": [
    "Errachidia", "Ouarzazate", "Tinghir", "Zagora", "Midelt", "Rissani", "Erfoud",
    "Boumalne Dadès", "Goulmima", "Tinejdad", "Alnif"
  ],
  "Souss-Massa": [
    "Agadir", "Inezgane", "Aït Melloul", "Taroudant", "Tiznit", "Tata", "Biougra",
    "Ouled Teïma", "Tafraout", "Aït Baha", "Lqliâa"
  ],
  "Guelmim-Oued Noun": [
    "Guelmim", "Sidi Ifni", "Tan-Tan", "Assa", "Zag", "El Ouatia"
  ],
  "Laâyoune-Sakia El Hamra": [
    "Laâyoune", "El Marsa", "Es-Semara", "Boujdour"
  ],
  "Dakhla-Oued Ed-Dahab": [
    "Dakhla", "Aousserd"
  ]
};