const mongoose = require('mongoose');
const catSchema = new mongoose.Schema({
 name: { type: String, required: true },
 color: { type: String, required: true },
 image: { type: String, required: false },
 description: { type: String, required: true },
 isAdopted: { type: Boolean, default: false }
});
const Cat = mongoose.model('Cat', catSchema);
module.exports = Cat;
