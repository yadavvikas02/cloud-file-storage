const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { ddb } = require('../services/dynamo');
const { GetCommand, PutCommand } = require('@aws-sdk/lib-dynamodb');

const router = express.Router();
const USERS_TABLE = process.env.DYNAMO_USERS_TABLE;

router.post('/register', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ error: 'username & password required' });

    // check user exists
    const getUser = await ddb.send(new GetCommand({
      TableName: USERS_TABLE,
      Key: { userId: username }
    }));
    if (getUser.Item) return res.status(400).json({ error: 'user exists' });

    const hash = await bcrypt.hash(password, 10);
    await ddb.send(new PutCommand({
      TableName: USERS_TABLE,
      Item: {
        userId: username,
        passwordHash: hash,
        createdAt: new Date().toISOString()
      }
    }));

    res.json({ message: 'registered' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'server error' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const result = await ddb.send(new GetCommand({ TableName: USERS_TABLE, Key: { userId: username } }));
    if (!result.Item) return res.status(401).json({ error: 'invalid credentials' });
    const valid = await bcrypt.compare(password, result.Item.passwordHash);
    if (!valid) return res.status(401).json({ error: 'invalid credentials' });

    const token = jwt.sign({ userId: username }, process.env.JWT_SECRET, { expiresIn: '12h' });
    res.json({ token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'server error' });
  }
});

module.exports = router;
