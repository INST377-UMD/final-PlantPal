/*planning planning planning*/
const { Schedule } = calendarjs;

/*pull all values from form*/
const taskForm = document.getElementById("taskForm");
const plantSelect = document.getElementById("plantSelect");
const taskMessage = document.getElementById("taskMessage");

/*more backend stuff :/// */
const plant_url = "/plant";
const task_url = "/task";

/*put all the plants in my nursery into the task dropdown*/
async function loadPlantOptions() {
    try {
        const response = await fetch(plant_url);

        if (!response.ok) {
            throw new Error("Unable to retrieve plants.");
        }

        const plants = await response.json();

        plants.forEach(plant => {
            const option = document.createElement("option");

            option.value = plant.id;
            option.textContent = plant.nickname;

            plantSelect.appendChild(option);
        });

    } catch (error) {
        console.error(error);
        taskMessage.textContent = "Unable to load your plants.";
    }
}

/*the due date can be no later than today unless ur a time traveller*/
document.getElementById("dueDate").min =
    new Date().toLocaleDateString("en-CA");

/*add teh task to supabaseeee*/
async function addTask() {
    const newTask = {
        plant_id: Number(plantSelect.value),
        category: document.getElementById("taskCategory").value,
        name: document.getElementById("taskName").value,
        due_date: document.getElementById("dueDate").value,
        complete: false,
        notes: document.getElementById("taskNotes").value || "",
        uid: ""
    };

    try {
        const response = await fetch(task_url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(newTask)
        });

        if (!response.ok) {
            throw new Error("Unable to save task.");
        }

        taskMessage.textContent = "Task successfully added!";

        taskForm.reset();

        /*reset minimum*/
        document.getElementById("dueDate").min =
            new Date().toLocaleDateString("en-CA");
        /*yay*/
        alert("Your task has been added!");

    } catch (error) {
        console.error(error);
        taskMessage.textContent = "There was an error saving your task.";
    } finally {
        loading.style.display = "none";
    }
}

/*load my plants wehn the page opens*/
loadPlantOptions();

/*get today in correct format*/
function getToday() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

/*as it sounds*/
function getFutureDate(days) {
    const date = new Date();
    date.setDate(date.getDate() + days);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// Create the weekly calendar
const plantSchedule = Schedule(
    document.getElementById("plantSchedule"),
    {
        type: "week",
        value: getToday(),
        grid: 30,
        data: ""
    }
);
