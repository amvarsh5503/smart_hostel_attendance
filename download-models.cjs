const fs = require('fs');
const https = require('https');
const path = require('path');

const modelsUrl = 'https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/';

const files = [
  'face_landmark_68_model-shard1',
  'face_landmark_68_model-weights_manifest.json',
  'face_recognition_model-shard1',
  'face_recognition_model-shard2',
  'face_recognition_model-weights_manifest.json',
  'ssd_mobilenetv1_model-shard1',
  'ssd_mobilenetv1_model-shard2',
  'ssd_mobilenetv1_model-weights_manifest.json'
];

const dest = path.join(__dirname, 'public', 'models');

if (!fs.existsSync(dest)) {
  fs.mkdirSync(dest, { recursive: true });
}

const downloadFile = (file) => {
  return new Promise((resolve, reject) => {
    const fileDest = path.join(dest, file);
    if (fs.existsSync(fileDest)) {
        console.log(`Skipping ${file}, already exists`);
        resolve();
        return;
    }
    const fileUrl = modelsUrl + file;
    const fileStream = fs.createWriteStream(fileDest);

    https.get(fileUrl, (res) => {
      if (res.statusCode !== 200) {
        reject(new Error(`Failed to get ${fileUrl} (${res.statusCode})`));
        return;
      }
      res.pipe(fileStream);

      fileStream.on('finish', () => {
        fileStream.close();
        console.log(`Downloaded ${file}`);
        resolve();
      });
    }).on('error', (err) => {
      fs.unlink(fileDest, () => reject(err));
    });
  });
};

const downloadAll = async () => {
  console.log('Downloading face-api models...');
  for (const file of files) {
    try {
      await downloadFile(file);
    } catch (err) {
      console.error(`Error downloading ${file}:`, err);
    }
  }
  console.log('Finished downloading models.');
};

downloadAll();
