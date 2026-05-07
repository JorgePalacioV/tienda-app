const { Router } = require('express');
const { getAll } = require('../controllers/categorias.controller');

const router = Router();

router.get('/', getAll);

module.exports = router;
