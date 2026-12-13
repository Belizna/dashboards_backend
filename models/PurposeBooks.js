import mongoose from "mongoose";

const PurposeBooksSchema = new mongoose.Schema({
    book_name: {
        type: String,
        required: true
    },
    status: {
        type: String,
    },
    author: {
        type: String,
        required: true
    },
    id_books: {
        type: String,
        required: true
    },
    year_books: {
        type: String,
        required: true
    },
    read_date: {
        type: String,
        required: false
    },
    month: {
        type: Number,
        required: true
    }
})

export default mongoose.model('PurposeBooks', PurposeBooksSchema);