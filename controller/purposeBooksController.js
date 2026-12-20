import WriteBooksModel from "../models/WriteBooksDiff.js";
import WriteBooks from "../models/WriteBooks.js";
import PurposeBooksModel from "../models/PurposeBooks.js";

export const purposeBooks_get = async (req, res) => {

    try {

        const write_books = await WriteBooksModel.find({ presence: "Не Прочитано" })
        const purposeBooks = await PurposeBooksModel.find({ year_books: req.params.year })

        const planned = purposeBooks.length

        const completed = purposeBooks.filter(item => item.status === 'completed').length;

        const percent = planned > 0
            ? Number(((completed / planned) * 100).toFixed(2))
            : 0;

        const data = {
            planned: planned,
            completed: completed,
            percent: percent
        }

        const romans = write_books.filter(item => item.presence === 'Не Прочитано' &&
            item.format === 'роман'
        ).length;

        console.log(romans)

        res.status(200).json({ write_books, purposeBooks, data })
    }
    catch (err) {
        res.status(500).json({ ...err })
    }
}

export const purposeBooks_add = async (req, res) => {

    try {
        const purposeBooksDoc = new PurposeBooksModel({
            _id: req.body.id_books,
            book_name: req.body.book_name,
            author: req.body.author,
            id_books: req.body.id_books,
            year_books: req.body.year_books,
            month: req.body.month,
            status: req.body.status,
            read_date: req.body.read_date,
        })

        const purposeBooks = await purposeBooksDoc.save()

        res.status(200).json({ purposeBooks })
    }
    catch (err) {
        res.status(500).json({ ...err })
    }
}

export const purposeBooks_delete = async (req, res) => {
    try {
        const deletePurposeBooks = await
            PurposeBooksModel.findByIdAndDelete(req.params.id)
        if (!deletePurposeBooks) {
            return res.status(404).send({
                message: 'Такой закладки нет'
            })
        }

        res.status(200).json({ deletePurposeBooks })
    }
    catch (err) {
        res.status(500).json({ ...err })
    }
}

export const purposeBooks_edit = async (req, res) => {

    try {

        const purposeBooks_edit = await
            PurposeBooksModel.findByIdAndUpdate(req.params.id, {
                book_name: req.body.book_name,
                author: req.body.author,
                status: req.body.status,
                read_date: req.body.read_date,
            })

        res.status(200).json({ purposeBooks_edit })
    }
    catch (err) {
        res.status(500).json({ ...err })
    }
}