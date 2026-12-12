// server.js
const express = require('express');
const morgan = require('morgan');
const methodOverride = require('method-override');
const dotenv = require('dotenv');

dotenv.config();

const mongoose = require('mongoose');
const Cat = require('./modules/cat.js');

// MongoDB connection
mongoose.connect(process.env.MONGODB_URI);
mongoose.connection.on('connected', () => {
  console.log(`Connected to MongoDB ${mongoose.connection.name}`);
});

const app = express();

// Middleware
app.set('view engine', 'ejs');
app.use(morgan('dev'));
app.use(express.urlencoded({ extended: false }));
app.use(express.static('public'));
app.use(methodOverride('_method'));

// Helper function to convert checkbox value
function convertIsAdopted(body) {
  return {
    ...body,
    isAdopted: body.isAdopted === 'on'
  };
}

// Home route
app.get('/', (req, res) => {
  res.render('home.ejs');
});

// NEW - Show form to create a new cat
app.get('/cats/new', (req, res) => {
  res.render('cats/new.ejs');
});

// CREATE - Add a new cat to the database
app.post('/cats', async (req, res) => {
  const catData = convertIsAdopted(req.body);
  await Cat.create(catData);
  res.redirect('/cats');
});

// INDEX - Show all cats
app.get('/cats', async (req, res) => {
  try {
    const allCats = await Cat.find({});
    res.render('cats/index.ejs', { cats: allCats });
  } catch (err) {
    console.error('Error fetching cats:', err);
    res.status(500).send('Internal Server Error');
  }
});

// SHOW - Show one cat
app.get('/cats/:catId', async (req, res) => {
  try {
    const foundCat = await Cat.findById(req.params.catId);
    console.log('req.params: ', req.params.catId);
    console.log('foundCat: ', foundCat);

    res.render('cats/show.ejs', {
      cat: foundCat,
    });
  } catch (error) {
    console.error(error);
    res.redirect('/cats');
  }
})

// DELETE - Remove a cat from the database
app.delete('/cats/:catId', async (req, res) => {
  await Cat.findByIdAndDelete(req.params.catId);
  res.redirect('/cats');
});

// EDIT - Show form to edit an existing cat
app.get('/cats/:catId/edit', async (req, res) => {
  const foundCat = await Cat.findById(req.params.catId);
  res.render('cats/edit.ejs', { cat: foundCat });
});

// UPDATE - Update a cat in the database
app.put('/cats/:catId', async (req, res) => {
  const catData = convertIsAdopted(req.body);
  await Cat.findByIdAndUpdate(req.params.catId, catData, { new: true });
  res.redirect(`/cats/${req.params.catId}`);
});

app.listen(3000, () => {
  console.log('Listening on port 3000');
});