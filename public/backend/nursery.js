/*all API information*/
const plants_url = `/api/plantslist`;
const details_url = "https://perenual.com/api/v2/species/details/";
const care_url = "https://perenual.com/api/species-care-guide-list";

function titleCase(str) {
    return str.toString().toLowerCase().split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
}

/*get the list of plants to populate dropdown*/
async function loadPlants() {
    console.log("start");
    const dropdown = document.getElementById("type");
    dropdown.innerHTML = '<option value="">Loading plants...</option>';

    /*infinite loop because we don't know how many pages there are*/
    let allPlants = [];
    let page = 1;
    while(true) {
        
        const url = `${plants_url}?indoor=1&page=${page}`;

        const response = await fetch(url);
        const result = await response.json();
        allPlants = allPlants.concat(result.data);

        /*once we reach last page, end loop*/
        if (page >= result.last_page) {
            break;
        }
        page++;
    }   

    console.log(allPlants);

    /*remove duplicates*/
    const uniquePlants = {};

    allPlants.forEach(plant => {
        if (!plant.common_name) return;
        const commonName = plant.common_name.trim().toLowerCase();
        console.log(commonName);
        if (!Object.hasOwn(uniquePlants, commonName)) {
            uniquePlants[commonName] = plant.id;
            console.log(plant.id);
        }
    });

    /*sort alphabetically bc its easier*/
    const plants = Object.keys(uniquePlants);
    const ids = Object.values(uniquePlants);

    plants.sort((a, b) =>
        a.localeCompare(b)
    );

    dropdown.innerHTML = '<option value="">Select your plant:</option>';

    let counter = 0;
    plants.forEach(plant => {
        const option = document.createElement("option");

        option.value = ids[counter];
        option.textContent = titleCase(plants[counter]);

        dropdown.appendChild(option);

        counter++;

    });
} 


async function getPlantDetails(speciesID) {

    const url =
        `${DETAILS_URL}${speciesID}?key=${API_KEY}`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to retrieve plant details.");
    }

    return await response.json();

}

/*get the specific care guide of an individual plant*/
async function getCareGuide(speciesID) {
    const url = `${care_url}?species_id=${speciesID}&key=${key}`;
    const response = await fetch(url);
    const result = await response.json();

    return result.data;
}


function findCareSection(guides, sectionType) {

    for (const guide of guides) {

        if (!guide.section) continue;

        const section = guide.section.find(item =>
            item.type.toLowerCase() === sectionType.toLowerCase()
        );

        if (section) {
            return section.description;
        }

    }

    return "No additional information available.";

}

/*swiper setup*/
const swiper = new Swiper(".swiper", {
    direction: "horizontal",
    loop: false,

    pagination: {
        el: ".swiper-pagination",
        clickable: true
    },

    navigation: {
        nextEl: ".swiper-button-next",
        prevEl: ".swiper-button-prev"
    },

    observer: true,
    observeParents: true
});

/*run straight away*/
loadPlants();