const router = require('express').Router();
const validate = require('../middleware/validate');
const auth = require('../middleware/auth');
const c = require('../controllers/aiController');

router.use(auth);
router.get('/status', c.status);
router.post('/analyze', validate(c.analyzeSchema), c.analyze);
router.post('/cover-letter', validate(c.coverLetterSchema), c.coverLetter);

module.exports = router;
