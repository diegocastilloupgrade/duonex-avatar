------
Índice
---
index.js
liveavatarService.js
routes.js
------

----
index.js
--
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const routes = require('./routes');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.use('/api', routes);

app.listen(PORT, () => {
  console.log(`Backend listening on port ${PORT}`);
});


----
liveavatarService.js
--
const axios = require('axios');

const LIVEAVATAR_API_KEY    = process.env.LIVEAVATAR_API_KEY;
const LIVEAVATAR_AVATAR_ID  = process.env.LIVEAVATAR_AVATAR_ID;
const LIVEAVATAR_CONTEXT_ID = process.env.LIVEAVATAR_CONTEXT_ID;
const LIVEAVATAR_VOICE_ID   = process.env.LIVEAVATAR_VOICE_ID;

const BASE_URL = 'https://api.liveavatar.com/v1';

async function createLiveAvatarSession(userContext, quiz) {
  const headers = {
    'X-API-KEY': LIVEAVATAR_API_KEY,
    'accept': 'application/json',
    'content-type': 'application/json'
  };

  // LLAMADA 1: Crear el session token
  const tokenResponse = await axios.post(
    `${BASE_URL}/sessions/token`,
    {
      mode: 'FULL',
      avatar_id: LIVEAVATAR_AVATAR_ID,
      avatar_persona: {
        voice_id: LIVEAVATAR_VOICE_ID,
        context_id: LIVEAVATAR_CONTEXT_ID,
        language: 'es'
      }
    },
    { headers }
  );

  const { session_token, session_id } = tokenResponse.data.data;

  // LLAMADA 2: Arrancar la sesión
  const startResponse = await axios.post(
    `${BASE_URL}/sessions/start`,
    {},
    {
      headers: {
        'accept': 'application/json',
        'authorization': `Bearer ${session_token}`
      }
    }
  );

  const startData = startResponse.data.data;

  return {
    sessionId: startData.session_id,
    livekitUrl: startData.livekit_url,
    livekitToken: startData.livekit_client_token
  };
}

module.exports = { createLiveAvatarSession };


----
routes.js
--
const express = require('express');
const { createLiveAvatarSession } = require('./liveavatarService');

const router = express.Router();

// Endpoint que usará Angular
router.post('/liveavatar/session', async (req, res) => {
  try {
    const { userContext, quiz } = req.body;

    if (!userContext || !quiz) {
      return res.status(400).json({ message: 'userContext y quiz son obligatorios' });
    }

    const sessionData = await createLiveAvatarSession(userContext, quiz);
    res.json(sessionData);
  } catch (error) {
    const status = error.response && error.response.status ? error.response.status : null;
    const data = error.response && error.response.data ? error.response.data : error.message;

    console.error('Error creating LiveAvatar session', status, data);

    res.status(500).json({
      message: 'Error creando la sesión de LiveAvatar',
      liveavatarError: data
    });
  }
});

module.exports = router;


