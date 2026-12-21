import Resource from '../models/resource.js';
import Category from '../models/category.js';

export async function listResources(req, res, next) {
    try {
        const filter = {};
        if (req.query.type) filter.type = req.query.type;
        if (req.query.category) filter.category = req.query.category;

        const resources = await Resource.find(filter)
            .populate('category', 'name')
            .sort({ created_at: -1 });

        return res.status(200).json({ resources });
    } catch (error) {
        next(error);
    }
}

export async function createResource(req, res, next) {
    try {
        const { title, type, category, description, topics, url } = req.body;

        if (!title || !type || !category) {
            return res
                .status(400)
                .json({ message: 'title, type, and category are required' });
        }

        const categoryDoc = await Category.findById(category);
        if (!categoryDoc) {
            return res.status(404).json({ message: 'Category not found' });
        }

        const parsedTopics = Array.isArray(topics)
            ? topics.map((t) => String(t).trim()).filter(Boolean)
            : String(topics || '')
                .split(',')
                .map((t) => t.trim())
                .filter(Boolean);

        const resource = await Resource.create({
            title: title.trim(),
            type,
            category: categoryDoc._id,
            description: (description || '').trim(),
            topics: parsedTopics,
            url: (url || '').trim(),
            created_by: req.user._id,
        });

        return res.status(201).json({ resource });
    } catch (error) {
        next(error);
    }
}

export async function deleteResource(req, res, next) {
    try {
        const resource = await Resource.findByIdAndDelete(req.params.id);
        if (!resource) {
            return res.status(404).json({ message: 'Resource not found' });
        }
        return res.status(200).json({ message: 'Resource deleted' });
    } catch (error) {
        next(error);
    }
}