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

async function stopLiveAvatarSession(sessionId) {
  const headers = {
    'X-API-KEY': LIVEAVATAR_API_KEY,
    'accept': 'application/json',
    'content-type': 'application/json'
  };

  await axios.post(
    `${BASE_URL}/sessions/${sessionId}/stop`,
    {},
    { headers }
  );
}

module.exports = { createLiveAvatarSession, stopLiveAvatarSession };