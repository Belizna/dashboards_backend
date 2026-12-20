import PiggyBank from "../models/PiggyBank.js";
import PiggyBankTransaction from "../models/PiggyBankTransaction.js";
import mongoose from "mongoose";

export const getPiggyBanks = async (req, res) => {
    try {
        const banks = await PiggyBank.find({
            status: 'active'
        }).sort({ createdAt: -1 });

        res.status(200).json(banks);

    } catch (error) {
        res.status(500).json({
            message: 'Ошибка получения копилок',
            error: error.message
        });
    }
};

export const getArchivedPiggyBanks = async (req, res) => {
    try {
        const banks = await PiggyBank.find({
            status: 'archived'
        }).sort({ updatedAt: -1 });

        res.status(200).json(banks);

    } catch (error) {
        res.status(500).json({
            message: 'Ошибка получения архива',
            error: error.message
        });
    }
};

export const createPiggyBank = async (req, res) => {
    try {
        const { name, targetAmount, deadline } = req.body;

        const amount = Number(targetAmount);

        if (!name || !Number.isFinite(amount) || amount <= 0) {
            return res.status(400).json({
                message: 'Некорректные данные копилки'
            });
        }

        const bank = await PiggyBank.create({
            name,
            targetAmount: amount,
            currentAmount: 0,
            deadline: deadline || null
        });

        res.status(201).json(bank);

    } catch (error) {
        res.status(500).json({
            message: 'Ошибка создания копилки'
        });
    }
};

export const updatePiggyBank = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, targetAmount, deadline } = req.body;

        const amount = Number(targetAmount);

        if (!name || !Number.isFinite(amount) || amount <= 0) {
            return res.status(400).json({
                message: 'Некорректные данные копилки'
            });
        }

        const bank = await PiggyBank.findByIdAndUpdate(
            id,
            {
                name,
                targetAmount: amount,
                deadline: deadline || null
            },
            { new: true, runValidators: true }
        );

        if (!bank) {
            return res.status(404).json({
                message: 'Копилка не найдена'
            });
        }

        res.json(bank);

    } catch (error) {
        res.status(500).json({
            message: 'Ошибка обновления копилки'
        });
    }
};

export const archivePiggyBank = async (req, res) => {
    try {
        const bank = await PiggyBank.findOneAndUpdate(
            {
                _id: req.params.id,
                status: 'active'
            },
            {
                status: 'archived'
            },
            {
                new: true
            }
        );

        if (!bank) {
            return res.status(404).json({
                message: 'Копилка не найдена'
            });
        }

        res.status(200).json(bank);

    } catch (error) {
        res.status(500).json({
            message: 'Ошибка архивирования копилки',
            error: error.message
        });
    }
};

export const restorePiggyBank = async (req, res) => {
    try {
        const bank = await PiggyBank.findOneAndUpdate(
            {
                _id: req.params.id,
                status: 'archived'
            },
            {
                status: 'active'
            },
            {
                new: true
            }
        );

        if (!bank) {
            return res.status(404).json({
                message: 'Архивная копилка не найдена'
            });
        }

        res.status(200).json(bank);

    } catch (error) {
        res.status(500).json({
            message: 'Ошибка восстановления копилки',
            error: error.message
        });
    }
};

export const deletePiggyBank = async (req, res) => {
    const session = await mongoose.startSession();

    try {
        await session.withTransaction(async () => {
            const bank = await PiggyBank.findOneAndDelete(
                {
                    _id: req.params.id,
                },
                { session }
            );

            if (!bank) {
                const error = new Error('Копилка не найдена');
                error.status = 404;
                throw error;
            }

            await PiggyBankTransaction.deleteMany(
                {
                    piggyBankId: bank._id,
                },
                { session }
            );
        });

        res.status(200).json({
            message: 'Копилка и история операций удалены'
        });

    } catch (error) {
        res.status(error.status || 500).json({
            message: error.message || 'Ошибка удаления копилки'
        });

    } finally {
        await session.endSession();
    }
};

export const createPiggyBankTransaction = async (req, res) => {
    const session = await mongoose.startSession();

    try {
        const { id } = req.params;
        const { type, amount, comment } = req.body;

        const transactionAmount = Number(amount);

        if (
            !['deposit', 'withdrawal'].includes(type) ||
            !Number.isFinite(transactionAmount) ||
            transactionAmount <= 0
        ) {
            return res.status(400).json({
                message: 'Некорректные данные операции'
            });
        }

        let result;

        await session.withTransaction(async () => {
            const update = type === 'deposit'
                ? { $inc: { currentAmount: transactionAmount } }
                : { $inc: { currentAmount: -transactionAmount } };

            const filter = {
                _id: id,
                status: 'active'
            };

            if (type === 'withdrawal') {
                filter.currentAmount = {
                    $gte: transactionAmount
                };
            }

            const bank = await PiggyBank.findOneAndUpdate(
                filter,
                update,
                {
                    new: true,
                    session
                }
            );

            if (!bank) {
                const existingBank = await PiggyBank.findById(id).session(session);

                if (!existingBank) {
                    throw new Error('Копилка не найдена');
                }

                if (existingBank.status !== 'active') {
                    throw new Error('Копилка находится в архиве');
                }

                throw new Error('Недостаточно средств');
            }

            const [transaction] = await PiggyBankTransaction.create([{
                piggyBankId: bank._id,
                type,
                amount: transactionAmount,
                balanceAfter: bank.currentAmount,
                comment: comment || ''
            }], { session });

            result = {
                bank,
                transaction
            };
        });

        res.status(201).json(result);

    } catch (error) {
        res.status(400).json({
            message: error.message || 'Ошибка создания операции'
        });
    } finally {
        await session.endSession();
    }
};

export const getPiggyBankTransactions = async (req, res) => {
    try {
        const {
            type,
            bankId,
            page = 1,
            limit = 50
        } = req.query;

        const filter = {};

        if (type) {
            filter.type = type;
        }

        if (bankId) {
            filter.piggyBankId = bankId;
        }

        const currentPage = Math.max(1, Number(page));
        const pageLimit = Math.max(1, Number(limit));

        const [transactions, total] = await Promise.all([
            PiggyBankTransaction.find(filter)
                .sort({ createdAt: -1 })
                .skip((currentPage - 1) * pageLimit)
                .limit(pageLimit),

            PiggyBankTransaction.countDocuments(filter)
        ]);

        res.json({
            transactions,
            total,
            page: currentPage,
            limit: pageLimit,
            totalPages: Math.ceil(total / pageLimit)
        });

    } catch (error) {
        res.status(500).json({
            message: 'Ошибка получения истории операций'
        });
    }
};