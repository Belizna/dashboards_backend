import WriteBooksModel from "../models/WriteBooksDiff.js";
import PulseModel from "../models/Pulse.js"
import AuthorFilter from "../models/AuthorDiffFilter.js";
import ScratchModel from "../models/TopsScratch.js"
import PulseScratchModel from "../models/PulseScratch.js"
import PurposeBooksModel from "../models/PurposeBooks.js";
import { format } from 'date-fns';

export const get_write_diff_books = async (req, res) => {
    try {

        var filteredAuthorList = []
        var filteredAddAuthorList = []
        const author = await AuthorFilter.find().sort({ 'author': 1 })

        var filteredList = []
        const write_books = await WriteBooksModel.find({
            compilation: req.params.book_name
        })

        if (!write_books) {
            return res.status(404).send({
                message: 'Книги не найдены'
            })
        }

        write_books.map(arr =>
            arr.collection_book != "" && arr.collection_book != null ?
                filteredList.push({ text: arr.collection_book, value: arr.collection_book }) : arr)

        let filter = [...new Set(filteredList.map(JSON.stringify))].map(JSON.parse);

        author.map(arr => {
            filteredAuthorList.push({ text: arr.author, value: arr.author })
            filteredAddAuthorList.push({ value: arr.author, label: arr.author })
        })

        res.status(200).json({
            write_books, filter, filteredAuthorList, filteredAddAuthorList
        })
    }
    catch (err) {
        res.status(500).json({
            err
        })
    }
}

export const edit_write_diff_books = async (req, res) => {
    try {

        const book = await WriteBooksModel.findById(req.params.id)

        const write_books_edit = await WriteBooksModel.
            findByIdAndUpdate(req.params.id, {
                book_name: req.body.book_name,
                format: req.body.format,
                collection_book: req.body.collection_book,
                presence: req.body.presence,
                author: req.body.author
            })

        if (book.presence === 'Не Прочитано' && req.body.presence === 'Прочитано') {
            const pulseDoc = new PulseModel({
                date_pulse: Date.now(),
                name_pulse: `${req.body.book_name} (${req.body.format})`,
                category_pulse: 'books',
                id_object: req.params.id
            })

            await pulseDoc.save()

            await PurposeBooksModel.
                findByIdAndUpdate(req.params.id, {
                    read_date: format(new Date(), 'dd-MM-yyyy'),
                    status: 'completed',
                    author: req.body.author,
                    book_name: req.body.book_name,
                })

            if (book.compilation === 'Романы') {

                const scratch = await ScratchModel.find({ name: req.body.book_name })

                await ScratchModel.updateOne({ name: req.body.book_name },
                    {
                        status: 'Выполнено'
                    }
                )

                const pulseDocScratch = new PulseScratchModel({
                    date_pulse: Date.now(),
                    name_pulse: req.body.book_name,
                    category_pulse: 'Книги',
                    id_object: scratch[0]._id.toString()
                })

                await pulseDocScratch.save()

            } else {
                const write_books = await WriteBooksModel.find(
                    { compilation: book.compilation, presence: 'Не Прочитано' })

                const scratch = await ScratchModel.find({ name: book.compilation })

                if (write_books.length === 0) {
                    await ScratchModel.updateOne({ name: book.compilation },
                        {
                            status: 'Выполнено'
                        }
                    )

                    const pulseDocScratch = new PulseScratchModel({
                        date_pulse: Date.now(),
                        name_pulse: book.compilation,
                        category_pulse: 'Книги',
                        id_object: scratch[0]._id.toString()
                    })

                    await pulseDocScratch.save()
                }
            }
        }
        else if (book.presence === 'Прочитано' && req.body.presence === 'Не Прочитано') {

            await PulseModel.deleteMany({ id_object: req.params.id })

            await PurposeBooksModel.
                findByIdAndUpdate(req.params.id, {
                    read_date: "",
                    status: 'planned',
                    author: req.body.author,
                    book_name: req.body.book_name,
                })

            if (book.compilation === 'Романы') {
                await ScratchModel.updateOne({ name: req.body.book_name },
                    {
                        status: 'Не выполнено'
                    }
                )

                await PulseScratchModel.deleteMany({ name_pulse: req.body.book_name })

            } else {

                await ScratchModel.updateOne({ name: book.compilation },
                    {
                        status: 'Не выполнено'
                    }
                )

                await PulseScratchModel.deleteMany({ name_pulse: book.compilation })
            }
        }

        res.status(200).json({
            write_books_edit
        })

    } catch (err) {
        res.status(500).json({
            err
        })
    }
}

export const add_write_diff_books = async (req, res) => {
    try {
        const write_books_doc = new WriteBooksModel({

            book_name: req.body.book_name,
            format: req.body.format,
            collection_book: req.body.collection_book,
            presence: req.body.presence,
            compilation: req.params.book_name,
            author: req.body.author
        })

        const writeBooks = await write_books_doc.save()

        res.status(200).json({
            writeBooks
        })
    }
    catch (err) {
        res.status(500).json({
            err
        })
    }
}

export const delete_write_diff_books = async (req, res) => {
    try {
        const deleteWriteBooks = await WriteBooksModel.
            findByIdAndDelete(req.params.id)

        await PulseModel.deleteMany({ id_object: req.params.id })

        res.status(200).json({
            deleteWriteBooks
        })
    }
    catch (err) {
        res.status(500).json({
            err
        })
    }
}