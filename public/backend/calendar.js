
const { Schedule } = calendarjs;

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
/*testing testing 1212*/
const exampleTasks = [
    {
        guid: "task-1",
        title: "Water Monstera",
        date: getToday(),
        start: "09:00",
        end: "09:30",
        color: "#04AA6D"
    },
    {
        guid: "task-2",
        title: "Prune Succulents",
        date: getFutureDate(2),
        start: "10:00",
        end: "10:30",
        color: "#80B918"
    },
    {
        guid: "task-3",
        title: "Fertilize Pothos",
        date: getFutureDate(5),
        start: "11:00",
        end: "11:30",
        color: "#40916C"
    }
];

// Create the weekly calendar
const plantSchedule = Schedule(
    document.getElementById("plant-schedule"),
    {
        type: "week",
        value: getToday(),
        grid: 30,
        data: exampleTasks
    }
);
