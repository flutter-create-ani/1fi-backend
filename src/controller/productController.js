const { Product, productSchemaZod } = require('../model/productModel');

const getProducts = async (req, res) => {
    try {
        const {id} = req.params;
        const products = await Product.find({id});
        
        if (products.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Product not found',
                data: null
            });
        }

        res.status(200).json({
            success: true,
            message: 'Products retrieved successfully',
            data: products
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
            data: null
        });
    }
};

const getAllProducts = async (req, res) => {
    try {
        const products = await Product.find();
        res.status(200).json({
            success: true,
            message: 'Products retrieved successfully',
            data: products
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
            data: null
        });
    }
};

const createProduct = async (req, res) => {
    try {
        const validationResult = productSchemaZod.safeParse(req.body);
        
        if (!validationResult.success) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: validationResult.error.errors,
                data: null
            });
        }

        const product = new Product(validationResult.data);
        await product.save();
        res.status(201).json({
            success: true,
            message: 'Product created successfully',
            data: product
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
            data: null
        });
    }
};

module.exports = { getProducts, getAllProducts, createProduct };