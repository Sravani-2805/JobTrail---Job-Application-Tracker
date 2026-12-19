const router = require('express').Router();
const validate = require('../middleware/validate');
const auth = require('../middleware/auth');
const c = require('../controllers/applicationController');

router.use(auth);
router.get('/', c.list);
router.get('/stats', c.stats); // must be declared before '/:id'
router.post('/', validate(c.createSchema), c.create);
router.get('/:id', c.getOne);
router.patch('/:id', validate(c.updateSchema), c.update);
router.delete('/:id', c.remove);

module.exports = router;
