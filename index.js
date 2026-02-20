const express = require('express');
const { Client } = require('pg');
const app = express();
const port = 3000;

app.use(express.json());
app.use(express.static('public'));

const client = new Client({
  user: 'postgres',
  host: 'localhost',
  database: 'postgres',
  password: '123',
  port: 5432,
});

client.connect().then(() => console.log("🐘 DB Bağlandı")).catch(err => console.error(err));

// LİSTELEME
app.get('/oyuncular', async (req, res) => {
  const sonuc = await client.query("SELECT * FROM oyuncular ORDER BY id DESC;");
  res.json(sonuc.rows);
});

// EKLEME
app.post('/oyuncu-ekle', async (req, res) => {
  const { isim, altin } = req.body;
  const sonuc = await client.query("INSERT INTO oyuncular (isim, altin) VALUES ($1, $2) RETURNING *;", [isim, altin]);
  res.status(201).json(sonuc.rows[0]);
});

// --- YENİ: SİLME ---
app.delete('/oyuncu-sil/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await client.query("DELETE FROM oyuncular WHERE id = $1;", [id]);
    res.json({ mesaj: "Oyuncu silindi" });
  } catch (err) {
    res.status(500).json({ hata: "Silinemedi" });
  }
});

// --- YENİ: ALTIN GÜNCELLEME (+100 Altın) ---
app.put('/oyuncu-guncelle/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const sonuc = await client.query("UPDATE oyuncular SET altin = altin + 100 WHERE id = $1 RETURNING *;", [id]);
    res.json(sonuc.rows[0]);
  } catch (err) {
    res.status(500).json({ hata: "Güncellenemedi" });
  }
});

app.listen(port, () => console.log(`🚀 http://localhost:${port}`));