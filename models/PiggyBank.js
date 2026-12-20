import mongoose from "mongoose";

const piggyBankSchema = new mongoose.Schema(
    {

        name: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100
        },

        targetAmount: {
            type: Number,
            required: true,
            min: 0
        },
        currentAmount: {
            type: Number,
            default: 0,
            min: 0
        },

        currency: {
            type: String,
            default: 'RUB'
        },

        status: {
            type: String,
            enum: ['active', 'completed', 'archived'],
            default: 'active'
        }
    },
    {
        timestamps: true
    }
);

export default mongoose.model('PiggyBank', piggyBankSchema);