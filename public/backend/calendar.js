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

/*the due date can be no earlier than today unless ur a time traveller*/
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
        await loadTasks();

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

/*initialize calendar*/
const plantSchedule = Schedule(
    document.getElementById("plantSchedule"),
    {
        type: "week",
        weekly: false,
        value: "2026-12-22",
        grid: 30,
        data: []
    }
);


/*category colors*/
const categoryColors = {
    "watering": "#3B82F6",
    "pruning": "#16A34A",
    "repotting": "#9333EA",
    "fertilizing": "#EA580C",
    "pest control": "#DC2626",
    "general care": "#64748B"
};

/*store these to use in multiple places*/
let savedTasks = [];
let savedPlants = [];

/*get tasks and plants from supabase*/
async function loadTasks() {
    try {
        const [taskResponse, plantResponse] = await Promise.all([
            fetch(task_url),
            fetch(plant_url)
        ]);

        if (!taskResponse.ok || !plantResponse.ok) {
            throw new Error("Unable to load tasks or plants.");
        }

        savedTasks = await taskResponse.json();
        savedPlants = await plantResponse.json();

        createCalendarTasks();
        displayTaskList();

    } catch (error) {
        console.error(error);

        document.getElementById("taskList").textContent =
            "Unable to load your tasks.";
    }
}

/*as it sounds getter*/
function getPlantNickname(plantId) {
    const plant = savedPlants.find(
        plant => Number(plant.id) === Number(plantId)
    );

    return plant.nickname;
}

/*juicy turn tasks onto actual calendar*/
function createCalendarTasks() {
    /*they were overlapping on the same day so now they get to stick together*/
    const tasksByDate = {};

    /*add the new bseties to their lsits*/
    savedTasks.forEach(task => {
        if (!tasksByDate[task.due_date]) {
            tasksByDate[task.due_date] = [];
        }

        tasksByDate[task.due_date].push(task);
    });

    /*create a list of events*/
    const calendarEvents = [];

    Object.entries(tasksByDate).forEach(([date, tasks]) => {
        tasks.forEach((task, index) => {
            /*if theyre on the same day they get diff spots 30 min apart*/
            const startMinutes = 9 * 60 + (index * 30);
            const endMinutes = startMinutes + 30;

            const formatTime = (minutes) => {
                const hours = String(Math.floor(minutes / 60)).padStart(2, "0");
                const mins = String(minutes % 60).padStart(2, "0");

                return `${hours}:${mins}`;
            };
            /*actually add it*/
            calendarEvents.push({
                guid: String(task.id),
                title: `${task.task_name} - ${getPlantNickname(task.plant_id)}`,
                date: date,
                start: formatTime(startMinutes),
                end: formatTime(endMinutes),
                color: categoryColors[task.task_category.toLowerCase()]
            });
        });
    });
    /*done*/
    plantSchedule.setData(calendarEvents);
}

/*task list below calendar*/
function displayTaskList() {
    const taskList = document.getElementById("taskList");

    /*clear old tasks*/
    taskList.innerHTML = "";

    /*sort tasks chronologically*/
    const sortedTasks = [...savedTasks].sort((a, b) =>
        a.due_date.localeCompare(b.due_date)
    );

    if (sortedTasks.length === 0) {
        taskList.textContent = "You don't have any tasks yet!";
        return;
    }

    sortedTasks.forEach(task => {

        const taskItem = document.createElement("div");
        taskItem.className = "task-item";

        /*task checkbox*/
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.complete;

        /*delete button*/
        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "button-28";
        deleteButton.innerHTML = '<i class="fa-solid fa-trash-can"></i>';

        /*delete task from supabase*/
        deleteButton.addEventListener("click", async () => {

            const confirmDelete = confirm(
                `Are you sure you want to delete "${task.task_name}"?`
            );

            if (!confirmDelete) return;

            try {
                const response = await fetch(`${task_url}/${task.id}`, {
                    method: "DELETE"
                });

                if (!response.ok) {
                    throw new Error("Unable to delete task.");
                }

                /*refresh calendar and task list*/
                await loadTasks();

            } catch (error) {
                console.error(error);
                alert("Unable to delete task. Please try again.");
            }
        });

        /*task name*/
        const taskName = document.createElement("span");
        taskName.textContent = task.task_name;

        /*plant nickname*/
        const plantName = document.createElement("span");
        plantName.textContent = getPlantNickname(task.plant_id);

        /*category*/
        const category = document.createElement("span");
        category.textContent = task.task_category;

        /*due date*/
        const dueDate = document.createElement("span");
        dueDate.textContent = task.due_date;

        /*category color*/
        category.style.color =
            categoryColors[task.task_category.toLowerCase()];

        /*completed task styling*/
        if (task.complete) {
            taskName.style.textDecoration = "line-through";
            taskItem.classList.add("completed-task");
        }

        /*update supabase when checkbox changes*/
        checkbox.addEventListener("change", () => {
            updateTaskCompletion(task.id, checkbox.checked);
        });

        taskItem.append(
            checkbox,
            taskName,
            plantName,
            category,
            dueDate,
            deleteButton
        );

        taskList.appendChild(taskItem);
    });
}

/*update supabase*/
async function updateTaskCompletion(taskId, isComplete) {

    try {
        const response = await fetch(`${task_url}/${taskId}`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                complete: isComplete
            })
        });

        if (!response.ok) {
            throw new Error("Unable to update task.");
        }

        /*reload both displays*/
        await loadTasks();

    } catch (error) {
        console.error(error);
        alert("Unable to update task. Please try again.");
        await loadTasks();
    }
}

/*load everything when the page opens*/
loadTasks();
