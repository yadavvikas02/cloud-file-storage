const { S3Client, PutObjectCommand, GetObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const REGION = process.env.AWS_REGION;
const BUCKET = process.env.S3_BUCKET;

const s3 = new S3Client({ region: REGION });

async function uploadFileBuffer(key, buffer, contentType) {
  const cmd = new PutObjectCommand({
    Bucket: BUCKET,
    Key: key,
    Body: buffer,
    ContentType: contentType
  });
  await s3.send(cmd);
  return key;
}

async function getPresignedUrl(key, expiresIn = 300) {
  const cmd = new GetObjectCommand({
    Bucket: BUCKET,
    Key: key
  });
  const url = await getSignedUrl(s3, cmd, { expiresIn });
  return url;
}

module.exports = { uploadFileBuffer, getPresignedUrl };
