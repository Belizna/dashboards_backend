import PurposeGamesModel from "../models/PurposeGames.js";
import GamesModel from "../models/Games.js";

export const purposeGames_get = async (req, res) => {

    try {

        const libraryGames = await GamesModel.find({ presence: "Не Пройдено" })
        const purposeGames = await PurposeGamesModel.find({ year_games: req.params.year })

        const planned = purposeGames.length
        const completed = purposeGames.filter(item => item.status === 'completed').length;
        const percent = planned > 0
            ? Number(((completed / planned) * 100).toFixed(2))
            : 0;

        const data = {
            planned: planned,
            completed: completed,
            percent: percent
        }

        res.status(200).json({ libraryGames, purposeGames, data })
    }
    catch (err) {
        res.status(500).json({ ...err })
    }
}

export const purposeGames_add = async (req, res) => {

    try {
        const purposeGamesDoc = new PurposeGamesModel({
            _id: req.body.id_games,
            game_name: req.body.game_name,
            compilation: req.body.compilation,
            id_games: req.body.id_games,
            year_games: req.body.year_games,
            month: req.body.month,
            status: req.body.status,
            read_date: req.body.read_date,
        })

        const purposeGames = await purposeGamesDoc.save()

        res.status(200).json({ purposeGames })
    }
    catch (err) {
        res.status(500).json({ ...err })
    }
}

export const purposeGames_delete = async (req, res) => {
    try {
        const deletePurposeGames = await
            PurposeGamesModel.findByIdAndDelete(req.params.id)
        if (!deletePurposeGames) {
            return res.status(404).send({
                message: 'Такой закладки нет'
            })
        }

        res.status(200).json({ deletePurposeGames })
    }
    catch (err) {
        res.status(500).json({ ...err })
    }
}