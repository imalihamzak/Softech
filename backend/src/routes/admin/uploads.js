const express_1 = require("express");
const upload_1 = require("../../middleware/upload");
const api_response_1 = require("../../utils/api-response");
const router = express_1.Router();
function buildAssetPayload(file) {
    return {
        url: `${process.env.PUBLIC_ASSETS_URL}/${file.filename}`,
        filename: file.filename,
        originalName: file.originalname,
        size: file.size,
        mimetype: file.mimetype,
    };
}
router.post('/image', upload_1.uploadImage.single('image'), async (req, res) => {
    try {
        if (!req.file)
            return api_response_1.error(res, 'No image file provided');
        return api_response_1.success(res, {
            data: buildAssetPayload(req.file),
            message: 'Image uploaded successfully',
        });
    }
    catch (err) {
        return api_response_1.serverError(res, err);
    }
});
router.post('/images', upload_1.uploadImage.array('images', 10), async (req, res) => {
    try {
        const files = req.files;
        if (!files || files.length === 0)
            return api_response_1.error(res, 'No image files provided');
        const data = files.map(buildAssetPayload);
        return api_response_1.success(res, { data, message: `${files.length} images uploaded` });
    }
    catch (err) {
        return api_response_1.serverError(res, err);
    }
});
router.post('/video', upload_1.uploadVideo.single('video'), async (req, res) => {
    try {
        if (!req.file)
            return api_response_1.error(res, 'No video file provided');
        return api_response_1.success(res, {
            data: buildAssetPayload(req.file),
            message: 'Video uploaded successfully',
        });
    }
    catch (err) {
        return api_response_1.serverError(res, err);
    }
});
module.exports = router;
