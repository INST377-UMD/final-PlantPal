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


