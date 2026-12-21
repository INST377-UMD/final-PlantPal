
const plant_url = "/plant";
const task_url = "/task";

window.onload = loadDashboard;

async function loadDashboard() {
    await Promise.all([
        loadPlantCount(),
        loadUpcomingTasks()
    ]);
}


/*sum plants in nursery*/
async function loadPlantCount() {
    const plantCount = document.getElementById("plantCount");
    try {
        const response = await fetch(plant_url);

        if (!response.ok) {
            throw new Error("Unable to retrieve plants.");
        }

        const plants = await response.json();

        plantCount.textContent = plants.length;

    } catch (error) {
        console.error("Error loading plants:", error);
        plantCount.textContent = "--";
    }
}


/*sum incomplete tasks*/
async function loadUpcomingTasks() {
    const taskContainer = document.getElementById("upcomingTasks");

    try {
        const response = await fetch(task_url);

        if (!response.ok) {
            throw new Error("Unable to retrieve tasks.");
        }

        const tasks = await response.json();

        /*today without js being weird w dates as it does*/
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const nextWeek = new Date(today);
        nextWeek.setDate(today.getDate() + 7);

        /*onyl if incomplete*/
        const upcoming = tasks
            .filter(task => {
                const dueDate = new Date(task.due_date + "T00:00:00");

                return task.complete === false &&
                    dueDate >= today &&
                    dueDate <= nextWeek;
            })
            .sort((a, b) => {
                return new Date(a.due_date) - new Date(b.due_date);
            });

        /*clear loading*/
        taskContainer.innerHTML = "";

        if (upcoming.length === 0) {
            taskContainer.textContent = "You're all caught up! No upcoming tasks.";
            return;
        }

        /*show only top 3 tasks*/
        upcoming.slice(0, 3).forEach(task => {
            const taskItem = document.createElement("div");
            taskItem.className = "home-task";

            const taskName = document.createElement("p");
            taskName.textContent = task.task_name;

            const taskDate = document.createElement("span");
            taskDate.textContent = formatTaskDate(task.due_date);

            taskItem.appendChild(taskName);
            taskItem.appendChild(taskDate);

            taskContainer.appendChild(taskItem);
        });

        /*if theres >3 tasks show a count*/
        if (upcoming.length > 3) {
            const moreTasks = document.createElement("p");
            moreTasks.className = "more-tasks";
            moreTasks.textContent = `And ${upcoming.length - 3} more tasks...`;

            taskContainer.appendChild(moreTasks);
        }

    } catch (error) {
        console.error("Error loading tasks:", error);
        taskContainer.textContent = "Unable to load your tasks.";
    }
}


/*js date formatting as always :( */
function formatTaskDate(dateString) {
    const date = new Date(dateString + "T00:00:00");

    return date.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric"
    });
}
