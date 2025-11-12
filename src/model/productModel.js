const mongoose = require('mongoose');
const crypto = require('crypto');
const { z } = require('zod');

const productSchema = new mongoose.Schema({
    id: {
        type: String,
        default: () => crypto.randomUUID(),
        required: true,
        unique: true,
    },
    name: {
        type: String,
        required: true,
    },
  storage: {
    type: [String],
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  isNewProduct: {
    type: Boolean,
    required: true,
    default: true,
  },
  variant: {
    type: [
        {
            name: {
                type: String,
                required: true,
            },
            image: {
                type: [String],
            }
        }
    ]
  },
  price: {
    originalPrice: {
        type: Number,
        required: true,
    },
    percentageDiscount: {
        type: Number,
        required: true,
    },
    finalPrice: {
        type: Number,
    }
  },
  EmiOptions: {
    type: [
        {
            duration: {
                type: Number,
                required: true,
            },
            interestRate: {
                type: Number,
                required: true,
            },
            emiAmount: {
                type: Number,
            },
            additionalCashback: {
                type: Number,
                required: true,
            },
        }
    ]
  }


},
{ timestamps: true, suppressReservedKeysWarning: true }
);

// calculate finalPrice and monthlyInstallment
productSchema.pre('save', function(next) {
    if (this.price.originalPrice && this.price.percentageDiscount !== undefined) {
        this.price.finalPrice = this.price.originalPrice * (1 - this.price.percentageDiscount / 100);
    }
    if (this.price.finalPrice && this.EmiOptions && Array.isArray(this.EmiOptions)) {
        this.EmiOptions.forEach(emiOption => {
            if (emiOption.duration && emiOption.interestRate !== undefined) {
                const principal = this.price.finalPrice - (emiOption.additionalCashback || 0);
                const monthlyRate = emiOption.interestRate / 100 / 12;
                const months = emiOption.duration;
                if (monthlyRate > 0) {
                    const emi = principal * monthlyRate * Math.pow(1 + monthlyRate, months) / 
                               (Math.pow(1 + monthlyRate, months) - 1);
                    emiOption.emiAmount = Math.round(emi * 100) / 100; 
                } else {
                    emiOption.emiAmount = Math.round((principal / months) * 100) / 100;
                }
            }
        });
    }

    next();
});

const emiOptionSchema = z.object({
    duration: z.number().positive(),
    interestRate: z.number().min(0),
    emiAmount: z.number().optional(),
    additionalCashback: z.number().min(0),
});

const productVariantSchema = z.object({
    name: z.string().min(1),
    image: z.array(z.string()).optional(),
});

const productPriceSchema = z.object({
    originalPrice: z.number().positive(),
    percentageDiscount: z.number().min(0).max(100),
    finalPrice: z.number().optional(),
});

const productSchemaZod = z.object({
    id: z.string().uuid().optional(),
    name: z.string().min(1),
    storage: z.array(z.string()).min(1),
    description: z.string().min(1),
    isNewProduct: z.boolean().default(true),
    variant: z.array(productVariantSchema).optional(),
    price: productPriceSchema,
    EmiOptions: z.array(emiOptionSchema).optional(),
});

const Product = mongoose.model('Product', productSchema);

module.exports = { Product, productSchemaZod };