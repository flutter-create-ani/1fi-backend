const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
require('./utils/dbConfig');
const productRoute = require('./routes/productRoute');
dotenv.config();

const app = express();
const port = process.env.PORT || 8080;
app.use(express.json());
app.use(cors());
app.use(express.urlencoded({ extended: true }));

app.use('/api', productRoute);

app.use((req, res) => {
    res.status(404).json({ message: 'Route not found' });
})

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});