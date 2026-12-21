window.addEventListener("load", () => {
    const latitude = localStorage.getItem("weatherLatitude");
    const longitude = localStorage.getItem("weatherLongitude");
    const location = localStorage.getItem("weatherLocation");

    if (latitude && longitude && location) {
        document.getElementById("locationBox").setAttribute("style", "display: none");
        getWeather(latitude, longitude, location);
    }
});


async function getWeather(latitude, longitude, location) {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,uv_index_max,weather_code,sunshine_duration,daylight_duration&temperature_unit=fahrenheit&precipitation_unit=inch&timezone=auto&forecast_days=7`;

    const response = await fetch(url);
    const result = await response.json();
    const daily = result.daily;

    //now we can build the cards

    const container = document.getElementById("weather-cards");
    container.innerHTML = "";
    
    //for the seven upcoming days of the week:
    for (let i = 0; i < 7; i++) {
        console.log(`Card number ${i}`);
        // Format the date
        const date = new Date(daily.time[i] + "T00:00:00");

        const day = date.toLocaleDateString("en-US", {
            weekday: "long"
        });

        const monthDay = date.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric"
        });

        // Get weather icon
        const icon = getWeatherIcon(daily.weather_code[i]);

        // Retrieve weather information
        const high = Math.round(daily.temperature_2m_max[i]);
        const low = Math.round(daily.temperature_2m_min[i]);

        const rainChance = daily.precipitation_probability_max[i];
        const rainAmount = daily.precipitation_sum[i];

        const uv = daily.uv_index_max[i];

        // Create card
        const card = document.createElement("div");

        card.classList.add("weather-card");

        card.innerHTML = `
            <h3>${day}</h3>
            <p>${monthDay}</p>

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


        container.appendChild(card);
    }

/*hide/reveal stuff*/
    document.getElementById("loading").setAttribute("style", "display: none");
    document.getElementById("forecast-location").innerHTML = `Forecast for ${location}`;
    document.getElementById("forecast-container").setAttribute("style", "");
    return false;
}

/*per examining NOAA weathercode chart*/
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