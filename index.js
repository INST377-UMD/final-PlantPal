const express = require('express');
const bodyParser = require('body-parser');
const supabaseClient = require('@supabase/supabase-js');
const dotenv = require('dotenv');

const app = express();
const port = 3000;
dotenv.config();

app.use(bodyParser.json());
app.use(express.static(__dirname + '/public'));

//initialize
const supabaseURL = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const plantAPIKey = process.env.PLANT_API_KEY;
const supabase = supabaseClient.createClient(supabaseURL, supabaseKey);


app.get('/', (req, res) => {
    res.sendFile('public/frontend/home.html', { root: __dirname });
});

app.get('/api/plantslist', async (req, res) => {
    try {
        const page = req.query.page || 1;
        const indoor = req.query.indoor || 1;

        console.log("Plant API Key exists:", !!plantAPIKey);
        console.log("Requested page:", page);

        const url = `https://perenual.com/api/v2/species-list?key=${plantAPIKey}&indoor=${indoor}&page=${page}`;

        const response = await fetch(url);

        console.log("Perenual status:", response.status);

        const result = await response.json();

        if (!response.ok) {
            console.error("Perenual error:", result);

            return res.status(response.status).json(result);
        }

        console.log("Perenual last page:", result.last_page);

        res.json(result);

    } catch (error) {
        console.error("Server error:", error);

        res.status(500).json({
            message: 'Unable to retrieve plants.',
            error: error.message
        });
    }
});

app.get('/api/plantscare', async (req, res) => {
    try {
        const page = req.query.page || 1;

        const url = `https://perenual.com/api/v2/species/details/${plantAPIKey}`;

        const response = await fetch(url);
        const result = await response.json();

        res.json(result);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Unable to retrieve plants.' });
    }
});

app.get('/api/plantsguide', async (req, res) => {
    try {
        const page = req.query.page || 1;

        const url = `https://perenual.com/api/species-care-guide-list${plantAPIKey}`;

        const response = await fetch(url);
        const result = await response.json();

        res.json(result);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Unable to retrieve plants.' });
    }
});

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
});


