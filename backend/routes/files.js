const express = require('express');
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');
const auth = require('../middleware/auth');
const { ddb } = require('../services/dynamo');
const { PutCommand, QueryCommand, GetCommand, UpdateCommand } = require('@aws-sdk/lib-dynamodb');
const { uploadFileBuffer, getPresignedUrl } = require('../services/s3');

const router = express.Router();
const FILES_TABLE = process.env.DYNAMO_FILES_TABLE;
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 100 * 1024 * 1024 } });

router.post('/upload', auth, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'file missing' });
    const userId = req.user.userId;
    const fileId = uuidv4();
    const key = `${userId}/${fileId}_${req.file.originalname}`;

    // upload to S3
    await uploadFileBuffer(key, req.file.buffer, req.file.mimetype);

    // store metadata in DynamoDB
    const item = {
      fileId,
      ownerId: userId,
      key,
      filename: req.file.originalname,
      contentType: req.file.mimetype,
      size: req.file.size,
      createdAt: new Date().toISOString(),
      sharedWith: []
    };
    await ddb.send(new PutCommand({ TableName: FILES_TABLE, Item: item }));

    res.json({ message: 'uploaded', file: item });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'upload error' });
  }
});

router.get('/my', auth, async (req, res) => {
  try {
    const userId = req.user.userId;
    // Query expects a GSI on ownerId; if not present, adjust table design.
    const params = {
      TableName: FILES_TABLE,
      IndexName: 'ownerId-index',
      KeyConditionExpression: 'ownerId = :o',
      ExpressionAttributeValues: { ':o': userId }
    };
    const result = await ddb.send(new QueryCommand(params));
    res.json({ files: result.Items || [] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'query error' });
  }
});

router.get('/download/:fileId', auth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const fileId = req.params.fileId;

    const get = await ddb.send(new GetCommand({ TableName: FILES_TABLE, Key: { fileId } }));
    if (!get.Item) return res.status(404).json({ error: 'file not found' });

    const file = get.Item;
    if (file.ownerId !== userId && !(file.sharedWith || []).includes(userId)) {
      return res.status(403).json({ error: 'not allowed' });
    }

    const url = await getPresignedUrl(file.key, parseInt(process.env.URL_EXPIRATION_SECONDS || '300'));
    res.json({ url });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'download error' });
  }
});

router.post('/share', auth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { fileId, targetUser } = req.body;
    if (!fileId || !targetUser) return res.status(400).json({ error: 'fileId and targetUser required' });

    const get = await ddb.send(new GetCommand({ TableName: FILES_TABLE, Key: { fileId } }));
    if (!get.Item) return res.status(404).json({ error: 'file not found' });
    if (get.Item.ownerId !== userId) return res.status(403).json({ error: 'only owner can share' });

    const updated = await ddb.send(new UpdateCommand({
      TableName: FILES_TABLE,
      Key: { fileId },
      UpdateExpression: 'SET sharedWith = list_append(if_not_exists(sharedWith, :empty_list), :t)',
      ExpressionAttributeValues: {
        ':t': [targetUser],
        ':empty_list': []
      }
    }));

    res.json({ message: 'shared' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'share error' });
  }
});

module.exports = router;
