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
        console.log(JSON.stringify(guide));
        console.log("how is this thing laid out");
        console.log(JSON.stringify(guide.data));
        console.log("please");
        console.log(JSON.stringify(guide.data[0]));
        console.log("you;ve got it");
        console.log(JSON.stringify(guide.data[0].section));
        console.log("so close");
        console.log(JSON.stringify(guide.data[0].section[0]));
        console.log("one more level");
        console.log(JSON.stringify(guide.data[0].section[0].description));
        const plant = {
            species_id: Number(speciesID),
            nickname: nickname,
            common_name: details.common_name,
            scientific_name: details.scientific_name.join(", "),
            image: details.default_image.thumbnail,
            sunlight: details.sunlight.join(", "),
            watering: details.watering,
            pruning: details.pruning_month.join(", "),
            notes: notes,
            care: {
                pruning: guide.section[0].description,
                sunlight: guide.section[1].description,
                watering: guide.section[2].description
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
        plantBox.style.display = "block";
    }

}

/*actually upload the plant into the database*/
async function createPlant(plant) {
    await fetch(`/plant`, {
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
            care_detailed: plant.care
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
    heading.textContent = plant.nickname;

    /*image should be directly below and will be the focal point of the card*/
    const image = document.createElement("img");
    image.src = plant.image;
    image.alt = plant.common_name;
    image.className = "plant-image";

    /*add the plant's scientific and common names below*/
    const scientific = document.createElement("p");
    scientific.textContent = `${plant.common_name} (${plant.scientific_name})`;

    /*list the basic care information along with detailed 'show more' button for all sections*/
    /*sunlight*/
    const sunlightSection = document.createElement("div");
    const sunlightText = document.createElement("p");
    sunlightText.textContent = plant.sunlight;

    const sunlightDetails = document.createElement("p");
    sunlightDetails.textContent = plant.care.sunlight;
    sunlightDetails.style.display = "none";

    const sunlightButton = document.createElement("button");
    /* if i have time ill make the button fun sunlightButton.class =  */
    sunlightButton.textContent = "Show More";

    sunlightButton.addEventListener("click", () => {
        const isHidden = sunlightDetails.style.display === "none";

        sunlightDetails.style.display = isHidden ? "block" : "none";
        sunlightButton.textContent = isHidden ? "Show Less" : "Show More";
    });

    sunlightSection.append(
        sunlightText,
        sunlightDetails,
        sunlightButton
    );
    /*watering*/
    const waterSection = document.createElement("div");
    const waterText = document.createElement("p");
    waterText.textContent = plant.watering;

    const waterDetails = document.createElement("p");
    waterDetails.textContent = plant.care.watering;
    waterDetails.style.display = "none";

    const waterButton = document.createElement("button");
    /* if i have time ill make the button fun waterButton.class =  */
    waterButton.textContent = "Show More";

    waterButton.addEventListener("click", () => {
        const isHidden = waterDetails.style.display === "none";

        waterDetails.style.display = isHidden ? "block" : "none";
        waterButton.textContent = isHidden ? "Show Less" : "Show More";
    });

    waterSection.append(
        waterText,
        waterDetails,
        waterButton
    );
    /*pruning*/
    const pruneSection = document.createElement("div");
    const pruneText = document.createElement("p");
    pruneText.textContent = plant.pruning;

    const pruneDetails = document.createElement("p");
    pruneDetails.textContent = plant.care.pruning;
    pruneDetails.style.display = "none";

    const pruneButton = document.createElement("button");
    /* if i have time ill make the button fun pruneButton.class =  */
    pruneButton.textContent = "Show More";

    pruneButton.addEventListener("click", () => {
        const isHidden = pruneDetails.style.display === "none";

        pruneDetails.style.display = isHidden ? "block" : "none";
        pruneButton.textContent = isHidden ? "Show Less" : "Show More";
    });

    pruneSection.append(
        pruneText,
        pruneDetails,
        pruneButton
    );

    /*finally, user inputted notes*/
    const notes = document.createElement("p");
    notes.textContent = `My Notes: ${plant.notes}`;

    // Delete button.
    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "button-34";
    deleteButton.textContent = "Remove Plant";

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

            /*remove the actual card*/
            const index = swiper.slides.indexOf(slide);
            if (index !== -1) {
                swiper.removeSlide(index);
            }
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
        const response = await fetch('/plant');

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
                care: plant.care_detailed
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