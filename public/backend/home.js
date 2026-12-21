/*more backend save urls hip hip hooray*/
const plant_url = "/plant";
const task_url = "/task";

/*setup immediately*/
window.onload = loadDashboard;

async function loadDashboard() {
    await Promise.all([
        loadPlantCount(),
        loadUpcomingTasks(),
        loadHomeWeather()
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

/*get weather in the most confoluted way ever bc im slow*/
async function loadHomeWeather() {
    const latitude = localStorage.getItem("weatherLatitude");
    const longitude = localStorage.getItem("weatherLongitude");
    const location = localStorage.getItem("weatherLocation");

    const weatherSummary = document.getElementById("weatherSummary");

    if (!latitude || !longitude) {
        weatherSummary.innerHTML = `
            <p>Set your location on the weather page to see your forecast here.</p>
            <a href="/frontend/weather.html">Set location</a>
        `;
        return;
    }
    /*get coordinates from user*/
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,uv_index_max,weather_code&temperature_unit=fahrenheit&precipitation_unit=inch&timezone=auto&forecast_days=1`;

    try {
        const response = await fetch(url);
        const result = await response.json();
        const daily = result.daily;

        // Get weather icon
        const icon = getWeatherIcon(daily.weather_code[0]);

        // Retrieve weather information
        const high = Math.round(daily.temperature_2m_max[0]);
        const low = Math.round(daily.temperature_2m_min[0]);

        const rainChance = daily.precipitation_probability_max[0];
        const rainAmount = daily.precipitation_sum[0];

        const uv = daily.uv_index_max[0];

        // Display today's weather
        weatherSummary.innerHTML = `
            <h3>${location}</h3>
            <p>${getToday()}</p>

            <i class="fa-solid ${icon} weather-icon"></i>

            <h2>${high}° / ${low}°</h2>

            <p>
                <i class="fa-solid fa-droplet"></i>
                ${rainChance ?? "N/A"}% chance of precipitation
            </p>

            <p>
                <i class="fa-solid fa-cloud-rain"></i>
                ${rainAmount.toFixed(2)} inches
            </p>

            <p>
                <i class="fa-solid fa-sun"></i>
                UV Index: ${uv.toFixed(1)}
            </p>
        `;

    } catch (error) {
        console.error("Error retrieving homepage weather:", error);
        weatherSummary.textContent = "Unable to load weather.";
    }
}

/*so unbelievably inefficient and useless, same funciton from other */
function getWeatherIcon(code) {
    if (code === 0) {
        return "fa-sun";
    } else if (code <= 2) {
        return "fa-cloud-sun";
    } else if (code === 3) {
        return "fa-cloud";
    } else if (code === 45 || code === 48) {
        return "fa-smog";
    } else if (code >= 51 && code <= 57) {
        return "fa-cloud-rain";
    } else if (code >= 61 && code <= 67) {
        return "fa-cloud-showers-heavy";
    } else if (code >= 71 && code <= 77) {
        return "fa-snowflake";
    } else if (code >= 80 && code <= 82) {
        return "fa-cloud-showers-heavy";
    } else if (code === 85 || code === 86) {
        return "fa-snowflake";
    } else if (code >= 95 && code <= 99) {
        return "fa-cloud-bolt";
    }

    return "fa-cloud";
}

/*get today in correct format*/
function getToday() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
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
