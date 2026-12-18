import Category from '../models/category.js';
import Quiz from '../models/quiz.js';
import Job from '../models/job.js';

export async function listCategories(req, res, next) {
    try {
        const categories = await Category.find().sort({ name: 1 });
        return res.status(200).json({ categories });
    } catch (error) {
        next(error);
    }
}

export async function createCategory(req, res, next) {
    try {
        const { name, description } = req.body;
        if (!name || !name.trim()) {
            return res.status(400).json({ message: 'Category name is required' });
        }

        const existing = await Category.findOne({
            name: { $regex: `^${name.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' },
        });
        if (existing) {
            return res.status(409).json({ message: 'Category already exists' });
        }

        const category = await Category.create({
            name: name.trim(),
            description: (description || '').trim(),
        });

        return res.status(201).json({ category });
    } catch (error) {
        next(error);
    }
}

export async function deleteCategory(req, res, next) {
    try {
        const { id } = req.params;

        const category = await Category.findById(id);
        if (!category) {
            return res.status(404).json({ message: 'Category not found' });
        }

        const [quizCount, jobCount] = await Promise.all([
            Quiz.countDocuments({ category: id }),
            Job.countDocuments({ category: id }),
        ]);

        if (quizCount > 0 || jobCount > 0) {
            return res.status(409).json({
                message: 'Cannot delete category that is in use by quizzes or jobs',
            });
        }

        await Category.findByIdAndDelete(id);
        return res.status(200).json({ message: 'Category deleted' });
    } catch (error) {
        next(error);
    }
}