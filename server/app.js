const express = require('express');
const fs = require('fs/promises');  // lets you read/write files
const app = express();

//middleware to add rows to csv file
app.use(async (req, res, next) => {
    const agent = req.headers['user-agent'].replace(/,/g, '');  //needed to remove commas 
    const str = (`${agent},${new Date().toISOString()},${req.method},${req.url},${'HTTP/' + req.httpVersion},${200}\n`);
    console.log(str);
    await fs.appendFile('log.csv', str);
    next();        // passes control to the next route -- without it, request "hangs"
});

//routes
app.get('/', (req, res) => {        
    res.status(200).send('ok');
});

app.get('/logs', async (req, res) => {   
    let data = await fs.readFile('log.csv');
    let lines = data.toString().split('\n'); // data is stored in binary so we need to turn it into something readable again; 
    let headers = lines[0].split(','); 
    let rows = lines.slice(1);
        
    let result = rows.map(row => {      //for each row, run this function:
        let values = row.split(',');    // split row into values
        let obj = {};  
        headers.forEach((header, i) => {  //match headers to values
            obj[header] = values[i];
        });
        return obj;   });
    
    res.json(result); // send final result as json response
});

module.exports = app;       //export the app