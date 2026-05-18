const express = require('express');
const { createLiveAvatarSession, stopLiveAvatarSession } = require('./liveavatarService');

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

router.post('/liveavatar/session/stop', async (req, res) => {
  try {
    const { sessionId } = req.body;
    if (!sessionId) {
      return res.status(400).json({ message: 'sessionId es obligatorio' });
    }

    await stopLiveAvatarSession(sessionId);
    res.json({ ok: true });
  } catch (error) {
    const status = error.response && error.response.status ? error.response.status : null;
    const data = error.response && error.response.data ? error.response.data : error.message;

    console.error('Error stopping LiveAvatar session', status, data);

    res.status(500).json({
      message: 'Error parando la sesión de LiveAvatar',
      liveavatarError: data
    });
  }
});

module.exports = router;
