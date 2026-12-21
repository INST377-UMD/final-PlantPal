/*all API information*/
const plants_url = `/api/plantslist`;
const details_url = "/api/plantsdetails/";
const guide_url = "/api/plantsguide/";
const saved_url = "/plant";

/*swiper to display all our created plants*/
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

/*helper to make names display more professionally with title case in the dropdown*/
function titleCase(str) {
    return str.toString().toLowerCase().split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
}

/*get the list of plants to populate dropdown*/
async function loadPlants() {
    const dropdown = document.getElementById("type");
    dropdown.innerHTML = '<option value="">Loading plants...</option>';

    /*infinite loop because we don't know how many pages there are*/
    let allPlants = [];
    let page = 1;
    while(true) {
        
        const url = `${plants_url}?page=${page}`;

        const response = await fetch(url);
        const result = await response.json();
        allPlants = allPlants.concat(result.data);

        /*once we reach last page, end loop*/
        if (page >= result.last_page) {
            break;
        }
        page++;
    }   

    /*remove duplicates*/
    const uniquePlants = {};

    allPlants.forEach(plant => {
        if (!plant.common_name) return;
        /*cant pay for the premium version*/
        if (plant.id > 3000) return;   
        const commonName = plant.common_name.trim().toLowerCase();
        if (!Object.hasOwn(uniquePlants, commonName)) {
            uniquePlants[commonName] = plant.id;
        }
    });

    /*sort alphabetically bc its easier*/
    const plants = Object.keys(uniquePlants);
    const ids = Object.values(uniquePlants);

    plants.sort((a, b) =>
        a.localeCompare(b)
    );

    dropdown.innerHTML = '<option value="">Select your plant</option>';

    let counter = 0;
    plants.forEach(plant => {
        const option = document.createElement("option");

        option.value = ids[counter];
        option.textContent = titleCase(plants[counter]);

        dropdown.appendChild(option);

        counter++;

    });
} 

/*run straight away*/
loadPlants();

/*literally just a call to the api again but to get the specific care details of the selected plant*/
async function getPlantDetails(speciesID) {
    const url = `${details_url}${speciesID}`;
    const response = await fetch(url);
    return await response.json();
}

/*same thing, another call to the api to get more SPECIFIC care guide to 'show more'*/
async function getCareGuide(speciesID) {
    const url = `${guide_url}${speciesID}`;
    const response = await fetch(url);
    const result = await response.json();

    return result.data;
}

/*this is the meat of this function, it takes all the data, creates a card for your plant, and adds it to the swiper*/
async function addPlant() {
    /*grab all values inputted by the user*/
    const nickname = document.getElementById("name").value.trim();
    const speciesID = document.getElementById("type").value;
    const notes = document.getElementById("notes").value.trim();

    /*get the actual html elements so that we can edit them*/
    const plantBox = document.getElementById("plantBox");
    const loading = document.getElementById("loading");
    /*show that it is loading and hide the input box*/
    plantBox.style.display = "none";
    loading.style.display = "block";

    try {
        const details = await getPlantDetails(speciesID);
        const guide = await getCareGuide(speciesID);

        /*create an object for the plant with all appropriate details*/
        const plant = {
            species_id: Number(speciesID),
            nickname: nickname,
            common_name: details.common_name,
            scientific_name: details.scientific_name.join(", "),
            image: details.default_image.thumbnail || "https://cdn-icons-png.flaticon.com/512/5717/5717878.png",
            sunlight: details.sunlight.join(", "),
            watering: details.watering,
            pruning: details.pruning_month.join(", "),
            notes: notes,
            care_detailed: {
                pruning: guide[0].section[0].description,
                sunlight: guide[0].section[1].description,
                watering: guide[0].section[2].description
            }
        };

        /*add the plant tot the supabase*/
        await createPlant(plant);

        /*clear the form for if they want to add more*/
        document.getElementById("plantForm").reset();

        /*yay*/
        alert("Your plant has been added!");
    } catch (error) {
        console.error("Error adding plant:", error);
        alert("Unable to add your plant. Please try again.");
    } finally {
        /*set the right elements as (in)visible!*/
        loading.style.display = "none";
    }

}

/*actually upload the plant into the database*/
async function createPlant(plant) {
    await fetch(saved_url, {
        method: 'POST',
        body: JSON.stringify({
            uid: "", /*idk if i have time for lo9gin functionality*/
            species_id: plant.species_id,
            nickname: plant.nickname,
            common_name: plant.common_name,
            scientific_name: plant.scientific_name,
            image: plant.image,
            sunlight: plant.sunlight,
            watering: plant.watering,
            pruning: plant.pruning,
            notes: plant.notes,
            care_detailed: plant.care_detailed
        }),
        headers: {
        'content-type': 'application/json',
        },
    }).then((result) => result.json());

    /*load all plants into the swiper*/
    await loadPlantData();
}


/*create all the html values to put in the swiper card*/
function addPlantCard(plant) {
    const slide = document.createElement("div");
    slide.className = "swiper-slide";
    const card = document.createElement("div");
    card.className = "plant-card";

    /*heading is the nickname given*/
    const heading = document.createElement("h2");
    heading.textContent = `${plant.nickname}`;

    /*image should be directly below and will be the focal point of the card*/
    const image = document.createElement("img");
    image.src = plant.image;
    image.alt = plant.common_name;
    image.className = "plant-image";

    /*add the plant's scientific and common names below*/
    const scientific = document.createElement("div");
    scientific.className = "care-section";
    const scientific_name = document.createElement("h3");
    scientific_name.innerHTML = `<i class="fa-solid fa-seedling"></i> Plant Species: `;
    const name_details = document.createElement("p");
    name_details.textContent = `${titleCase(plant.common_name)} (${titleCase(plant.scientific_name)})`;
    scientific.append(
        scientific_name,
        name_details
    );

    /*list the basic care information along with detailed 'show more' button for all sections*/
    /*sunlight*/
    const sunlightSection = document.createElement("div");
    sunlightSection.className = "care-section";
    const sunlightText = document.createElement("p");
    const sunlightLabel = document.createElement("h3");
    sunlightLabel.innerHTML = '<i class="fa-solid fa-sun"></i> Sunlight Requirements:';
    sunlightText.textContent = titleCase(plant.sunlight);

    const sunlightDetails = document.createElement("p");
    sunlightDetails.textContent = plant.care_detailed.sunlight;
    sunlightDetails.style.display = "none";

    const sunlightButton = document.createElement("button");
    sunlightButton.className = "button-28";
    sunlightButton.textContent = "Show More";

    sunlightButton.addEventListener("click", () => {
        const isHidden = sunlightDetails.style.display === "none";

        sunlightDetails.style.display = isHidden ? "block" : "none";
        sunlightButton.textContent = isHidden ? "Show Less" : "Show More";
    });

    sunlightSection.append(
        sunlightLabel,
        sunlightText,
        sunlightDetails,
        sunlightButton
    );
    /*watering*/
    const waterSection = document.createElement("div");
    waterSection.className = "care-section";
    const waterText = document.createElement("p");
    const waterLabel = document.createElement("h3");
    waterLabel.innerHTML = '<i class="fa-solid fa-droplet"></i> Watering Requirements:';
    waterText.textContent = plant.watering;

    const waterDetails = document.createElement("p");
    waterDetails.textContent = plant.care_detailed.watering;
    waterDetails.style.display = "none";

    const waterButton = document.createElement("button");
    waterButton.className = "button-28";
    waterButton.textContent = "Show More";

    waterButton.addEventListener("click", () => {
        const isHidden = waterDetails.style.display === "none";

        waterDetails.style.display = isHidden ? "block" : "none";
        waterButton.textContent = isHidden ? "Show Less" : "Show More";
    });

    waterSection.append(
        waterLabel,
        waterText,
        waterDetails,
        waterButton
    );
    /*pruning*/
    const pruneSection = document.createElement("div");
    pruneSection.className = "care-section";
    const pruneText = document.createElement("p");
    const pruneLabel = document.createElement("h3");
    pruneLabel.innerHTML = '<i class="fa-solid fa-scissors"></i> Pruning Requirements:';
    pruneText.textContent = plant.pruning;

    const pruneDetails = document.createElement("p");
    pruneDetails.textContent = plant.care_detailed.pruning;
    pruneDetails.style.display = "none";

    const pruneButton = document.createElement("button");
    pruneButton.className = "button-28";
    pruneButton.textContent = "Show More";

    pruneButton.addEventListener("click", () => {
        const isHidden = pruneDetails.style.display === "none";

        pruneDetails.style.display = isHidden ? "block" : "none";
        pruneButton.textContent = isHidden ? "Show Less" : "Show More";
    });

    pruneSection.append(
        pruneLabel,
        pruneText,
        pruneDetails,
        pruneButton
    );

    /*finally, user inputted notes*/
    const notes = document.createElement("div");
    const notes_title = document.createElement("h3");
    notes.className = "care-section";
    notes_title.innerHTML = `<i class="fa-solid fa-note-sticky"></i> My Notes:`;
    const notes_details = document.createElement("p");
    notes_details.textContent = `${plant.notes}`;

    notes.append(
        notes_title,
        notes_details
    );

    // Delete button.
    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "button-28";
    deleteButton.innerHTML = '<i class="fa-solid fa-trash-can"></i> Remove Plant';

    deleteButton.addEventListener("click", async () => {
        const confirmDelete = confirm(
            `Are you sure you want to remove ${plant.nickname}?`
        );
        if (!confirmDelete) return;
        try {
            const response = await fetch(
                `${saved_url}/${plant.id}`,
                { method: "DELETE" }
            );
            if (!response.ok) {
                throw new Error("Unable to delete plant.");
            }

            /*remove the actual card by just readding the slides*/
            await loadPlantData();
        } catch (error) {
            console.error(error);
            alert("Unable to delete plant.");
        }

    });

    /*put it together and waht do you get?*/
    card.append(
        heading,
        image,
        scientific,
        sunlightSection,
        waterSection,
        pruneSection,
        notes,
        deleteButton
    );

    /*add it in*/
    slide.appendChild(card);
    swiper.appendSlide(slide);
    swiper.update();
}

/*load all previously saved plants from Supabase and add them to Swiper*/
async function loadPlantData() {
    try {
        /*get the existing plants*/
        const response = await fetch(saved_url);

        if (!response.ok) {
            throw new Error("Unable to retrieve saved plants.");
        }

        const plants = await response.json();

        console.log("Previously saved plants:", plants);

        /*clear swiper so no dupes*/
        swiper.removeAllSlides();

        /*go thru every plant and add them to swiper*/
        plants.forEach((plant) => {
            const plantData = {
                id: plant.id,
                species_id: plant.species_id,
                nickname: plant.nickname,
                common_name: plant.common_name,
                scientific_name: plant.scientific_name,
                image: plant.image,
                sunlight: plant.sunlight,
                watering: plant.watering,
                pruning: plant.pruning,
                notes: plant.notes,
                care_detailed: plant.care_detailed
            };
            addPlantCard(plantData);
        });
        /*updateee*/
        swiper.update();
    } catch (error) {
        console.error("Error loading saved plants:", error);
        alert("Unable to load your saved plants.");
    }
}

window.onload = loadPlantData;