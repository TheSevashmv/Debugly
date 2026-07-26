const express = require('express');
const cors = require('cors');
require('dotenv').config();
const Groq = require('groq-sdk');

const app = express();
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

app.use(cors());
app.use(express.json());

app.post('/analizar', async (req, res) => {
  const { code, language } = req.body;

  try {
    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [
        {
          role: 'system',
          content: `Eres un experto en ${language}. Analiza el código que te dan, encuentra errores, explica por qué pasan y da el código corregido. Responde en español, de forma breve y clara.`
        },
        {
          role: 'user',
          content: code
        }
      ]
    });

    const resultado = completion.choices[0].message.content;
    res.json({ resultado });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Algo salió mal analizando el código' });
  }
});

app.listen(3000, () => {
  console.log('Servidor corriendo en http://localhost:3000');
});