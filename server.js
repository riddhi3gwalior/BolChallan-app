const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static(__dirname));

app.get('/health', (req, res) => {
  res.json({ status: 'ok', app: 'BolChallan', port: PORT });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`BolChallan running on http://localhost:${PORT}`);
});
