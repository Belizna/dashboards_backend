import mongoose from "mongoose";

const PurposeGamesSchema = new mongoose.Schema({
    game_name: {
        type: String,
        required: true
    },
    status: {
        type: String,
    },
    compilation: {
        type: String,
        required: true
    },
    id_games: {
        type: String,
        required: true
    },
    year_games: {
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

export default mongoose.model('PurposeGames', PurposeGamesSchema);