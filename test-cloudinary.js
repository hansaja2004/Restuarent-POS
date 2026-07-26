const cloudinary = require('cloudinary').v2;

cloudinary.config({
  cloud_name: 'dwry7xwza',
  api_key: '428874445817925',
  api_secret: 'lHcHF9tcKIvd8emvxTmeyP545Rc',
});

async function testUpload() {
  try {
    const result = await cloudinary.uploader.upload('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', {
      folder: 'pos_products'
    });
    console.log("Success:", result.secure_url);
  } catch (err) {
    console.error("Cloudinary Error:", err);
  }
}

testUpload();
