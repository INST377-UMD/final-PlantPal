const express = require('express');
const bodyParser = require('body-parser');
const supabaseClient = require('@supabase/supabase-js');
const dotenv = require('dotenv');

const app = express();
const port = 3000;
dotenv.config();

app.use(bodyParser.json());
app.use(express.json());
app.use(express.static(__dirname + '/public'));

//initialize
const supabaseURL = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const plantAPIKey = process.env.PLANT_API_KEY;
const supabase = supabaseClient.createClient(supabaseURL, supabaseKey);


app.get('/', (req, res) => {
    res.sendFile('public/frontend/home.html', { root: __dirname });
});


/*get api links for plant data*/
/*theres three...*/
/*one*/
app.get('/api/plantslist', async (req, res) => {
    try {
        const page = req.query.page || 1;

        const url = `https://perenual.com/api/v2/species-list?key=${plantAPIKey}&indoor=1&page=${page}`;
        const response = await fetch(url);
        const result = await response.json();

        res.json(result);

    } catch (error) {
        console.error("Server error:", error);

        res.status(500).json({
            message: 'Unable to retrieve plants.',
            error: error.message
        });
    }
});
/*two*/
app.get('/api/plantsdetails/:speciesID', async (req, res) => {
    try {
        const speciesID = req.params.speciesID;

        const url = `https://perenual.com/api/v2/species/details/${speciesID}?&key=${plantAPIKey}`;

        const response = await fetch(url);
        const result = await response.json();

        res.status(response.status).json(result);

    } catch (error) {
        console.error("Details API error:", error);
        res.status(500).json({
            message: "Unable to save plant.",
            error: error.message,
            details: error.details,
            hint: error.hint,
            code: error.code
        });
    }
});
/*three*/
app.get('/api/plantsguide/:speciesID', async (req, res) => {
    try {
        const speciesID = req.params.speciesID;

        const url = `https://perenual.com/api/species-care-guide-list?key=${plantAPIKey}&species_id=${speciesID}`;

        const response = await fetch(url);
        const result = await response.json();

        res.json(result);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Unable to retrieve plants.' });
    }
});

/* NOT DOING LOGIN STUFF ILL ADD LTAER BUT RN ITS JUST ME USING IT
app.get('/profiles', async (req, res) => {
    console.log('Attempting to get all Users');

    const { data, error } = await supabase.from('Profiles').select();

    if (error) {
        console.log(`Error: ${JSON.stringify(error)}`);
        res.statusCode = 500;
        res.json({'message': 'An error occurred when attempting to retrieve your data.',});
    } else {
        console.log(`Received data: ${data}`);
        res.json(data);
    }

});

app.listen(port, ()=> {
    console.log(`App is available on port: ${port}`);
}); */

/*this is for editing supabase, post, delete, get*/
/*get*/
app.get('/plant', async (req, res) => {

    try {
        const { data, error } = await supabase
            .from('plants')
            .select('*')
            .order('created_at', { ascending: true });

        if (error) throw error;

        res.json(data);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Unable to retrieve saved plants."
        });
    }
});
/*post*/
app.post('/plant', async (req, res) => {

    try {
        const plant = req.body;

        if (!plant.species_id || !plant.nickname) {
            return res.status(400).json({
                message: "Nickname and species ID are required."
            });
        }

        const { data, error } = await supabase
            .from('plants')
            .insert([{
                uid: null,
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
            }])
            .select();

        if (error) throw error;

        res.status(201).json(data[0]);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Unable to save plant.",
            error: error.message,
            details: error.details,
            hint: error.hint,
            code: error.code
        });

    }

});
/*delete*/
app.delete('/plant/:id', async (req, res) => {

    try {

        const id = req.params.id;

        if (!/^\d+$/.test(id)) {
            return res.status(400).json({
                message: "Invalid plant ID."
            });
        }

        const { error } = await supabase
            .from('plants')
            .delete()
            .eq('id', id);

        if (error) throw error;

        res.json({
            message: "Plant successfully deleted."
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Unable to delete plant."
        });

    }

});

/*this is for editing supabase, post, delete, get CALENDAR*/
/*get*/
app.get('/task', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('tasks')
            .select('*')
            .order('created_at', { ascending: true });

        if (error) throw error;

        res.json(data);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Unable to retrieve saved tasks."
        });
    }
});
/*post*/
app.post('/task', async (req, res) => {

    try {
        const task = req.body;

        const { data, error } = await supabase
            .from('tasks')
            .insert([{
                plant_id: task.plant_id,
                task_category: task.category,
                task_name: task.name,
                due_date: task.due_date,
                complete: task.complete,
                notes: task.notes,
                uid: null /*i havent done login yet since im the only one using it lol*/
            }])
            .select();

        if (error) throw error;

        res.status(201).json(data[0]);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Unable to save task.",
            error: error.message,
            details: error.details,
            hint: error.hint,
            code: error.code
        });

    }

});
/*delete*/
app.delete('/task/:id', async (req, res) => {

    try {

        const id = req.params.id;

        if (!/^\d+$/.test(id)) {
            return res.status(400).json({
                message: "Invalid task ID."
            });
        }

        const { error } = await supabase
            .from('tasks')
            .delete()
            .eq('id', id);

        if (error) throw error;

        res.json({
            message: "Task successfully deleted."
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Unable to delete task."
        });

    }

});
/*patch, check off task*/
app.patch('/task/:id', async (req, res) => {
    try {
        const id = req.params.id;
        const { complete } = req.body;

        if (!/^\d+$/.test(id)) {
            return res.status(400).json({
                message: "Invalid task ID."
            });
        }

        if (typeof complete !== "boolean") {
            return res.status(400).json({
                message: "Completion status must be true or false."
            });
        }

        const { data, error } = await supabase
            .from('tasks')
            .update({ complete: complete })
            .eq('id', id)
            .select();

        if (error) throw error;

        if (!data.length) {
            return res.status(404).json({
                message: "Task not found."
            });
        }

        res.json(data[0]);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Unable to update task."
        });
    }
});


app.listen(port, () => {
    console.log(`App is available on port: ${port}`);
  });
