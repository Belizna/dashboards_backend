import mongoose from "mongoose";

const piggyBankTransactionSchema = new mongoose.Schema(
    {
        piggyBankId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'PiggyBank',
            required: true,
            index: true
        },
        type: {
            type: String,
            enum: ['deposit', 'withdrawal'],
            required: true
        },

        amount: {
            type: Number,
            required: true,
            min: 0
        },
        balanceAfter: {
            type: Number,
            required: true,
            min: 0
        },

        comment: {
            type: String,
            trim: true,
            maxlength: 500,
            default: ''
        }
    },
    {
        timestamps: true
    }
);

piggyBankTransactionSchema.index({
    piggyBankId: 1,
    createdAt: -1
});


export default mongoose.model('PiggyBankTransaction', piggyBankTransactionSchema);