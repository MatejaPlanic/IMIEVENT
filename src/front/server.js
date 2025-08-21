const express = require('express');
const path = require('path');

const app = express();
const PORT = 11032;

app.use(express.static(path.join(__dirname, 'build')));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'build', 'index.html'));
});

app.listen(PORT,"0.0.0.0", () => {
  console.log(`Server je pokrenut na http://softeng.pmf.kg.ac.rs:${PORT}`);
});