const express = require('express');
const router = express.Router();
const { getProducts, getAllProducts, createProduct } = require('../controller/productController');

router.get('/product/:id', getProducts);
router.get('/products', getAllProducts);
router.post('/products', createProduct);

module.exports = router;