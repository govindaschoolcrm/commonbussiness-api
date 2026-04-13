const BlogModel = require('../model/BlogModel');
const utility = require('../utility/utility');
const fs = require('fs');
const path = require('path');

// GET /api/blogs  (public — paginated)
exports.getAll = async (req, res) => {
  try {
    const { main_id, page = 1, limit = 10, category } = req.query;
    if (!main_id) return res.status(200).json({ success: 0, msg: 'main_id is required.' });

    const [data, total] = await Promise.all([
      BlogModel.getAll(main_id, page, limit, category || null),
      BlogModel.countAll(main_id, category || null),
    ]);

    return res.status(200).json({
      success: 1,
      msg: 'Blogs fetched.',
      data,
      pagination: { total, page: Number(page), limit: Number(limit), totalPages: Math.ceil(total / limit) },
    });
  } catch (er) {
    console.error('getAll blogs:', er);
    return res.status(200).json(utility.catch_res(er));
  }
};

// GET /api/blogs/latest  (public)
exports.getLatest = async (req, res) => {
  try {
    const { main_id, limit = 3 } = req.query;
    if (!main_id) return res.status(200).json({ success: 0, msg: 'main_id is required.' });

    const data = await BlogModel.getLatest(main_id, limit);
    return res.status(200).json({ success: 1, msg: 'Latest blogs fetched.', data });
  } catch (er) {
    console.error('getLatest blogs:', er);
    return res.status(200).json(utility.catch_res(er));
  }
};

// GET /api/blogs/:slug  (public)
exports.getBySlug = async (req, res) => {
  try {
    const { main_id } = req.query;
    const { slug } = req.params;
    if (!main_id) return res.status(200).json({ success: 0, msg: 'main_id is required.' });

    const blog = await BlogModel.getBySlug(slug, main_id);
    if (!blog) return res.status(200).json({ success: 0, msg: 'Blog post not found.' });

    const related = await BlogModel.getRelated(main_id, blog.category, blog.id, 2);
    return res.status(200).json({ success: 1, msg: 'Blog fetched.', data: blog, related });
  } catch (er) {
    console.error('getBySlug blog:', er);
    return res.status(200).json(utility.catch_res(er));
  }
};

// GET /api/admin/blogs  (protected)
exports.getAllAdmin = async (req, res) => {
  try {
    const main_id = req.decoded.main_id;
    const { page = 1, limit = 20, category } = req.query;

    const [data, total] = await Promise.all([
      BlogModel.getAll(main_id, page, limit, category || null),
      BlogModel.countAll(main_id, category || null),
    ]);

    return res.status(200).json({
      success: 1,
      msg: 'Blogs fetched.',
      data,
      pagination: { total, page: Number(page), limit: Number(limit), totalPages: Math.ceil(total / limit) },
    });
  } catch (er) {
    console.error('getAllAdmin blogs:', er);
    return res.status(200).json(utility.catch_res(er));
  }
};

// POST /api/admin/blogs  (protected)
exports.create = async (req, res) => {
  try {
    const main_id = req.decoded.main_id;
    const { title, slug: rawSlug, excerpt, content, author, author_bio, category, tags, read_time, status, published_at } = req.body;

    if (!title) {
      return res.status(200).json({ success: 0, msg: utility.errmsg(req, 'Title is required.') });
    }

    const slug = rawSlug ? utility.generateSlug(rawSlug) : utility.generateSlug(title);
    const slugExists = await BlogModel.checkSlugExists(slug, main_id);
    if (slugExists) {
      return res.status(200).json({ success: 0, msg: utility.errmsg(req, 'A blog with this slug already exists.') });
    }

    const data = {
      main_id,
      slug,
      title,
      excerpt: excerpt || null,
      content: content || null,
      image: req.file ? req.file.filename : null,
      author: author || null,
      author_bio: author_bio || null,
      category: category || null,
      tags: tags ? JSON.stringify(tags) : null,
      read_time: read_time || null,
      status: status !== undefined ? Number(status) : 1,
      published_at: published_at || new Date(),
    };

    const result = await BlogModel.create(data);
    return res.status(200).json({ success: 1, msg: 'Blog post created successfully.', data: { id: result.insertId, ...data } });
  } catch (er) {
    console.error('create blog:', er);
    return res.status(200).json(utility.catch_res(er));
  }
};

// PUT /api/admin/blogs/:id  (protected)
exports.update = async (req, res) => {
  try {
    const main_id = req.decoded.main_id;
    const { id } = req.params;

    const existing = await BlogModel.getById(id, main_id);
    if (!existing) {
      return res.status(200).json({ success: 0, msg: utility.errmsg(req, 'Blog post not found.') });
    }

    const { title, slug: rawSlug, excerpt, content, author, author_bio, category, tags, read_time, status, published_at } = req.body;
    const data = {};

    if (title !== undefined) data.title = title;
    if (excerpt !== undefined) data.excerpt = excerpt;
    if (content !== undefined) data.content = content;
    if (author !== undefined) data.author = author;
    if (author_bio !== undefined) data.author_bio = author_bio;
    if (category !== undefined) data.category = category;
    if (tags !== undefined) data.tags = JSON.stringify(tags);
    if (read_time !== undefined) data.read_time = read_time;
    if (status !== undefined) data.status = Number(status);
    if (published_at !== undefined) data.published_at = published_at;

    if (rawSlug !== undefined) {
      const slug = utility.generateSlug(rawSlug);
      const slugExists = await BlogModel.checkSlugExists(slug, main_id, id);
      if (slugExists) {
        return res.status(200).json({ success: 0, msg: utility.errmsg(req, 'A blog with this slug already exists.') });
      }
      data.slug = slug;
    }

    if (req.file) {
      if (existing.image) {
        fs.unlink(path.join(__dirname, '..', 'upload', 'blog', existing.image), () => {});
      }
      data.image = req.file.filename;
    }

    if (!Object.keys(data).length) {
      return res.status(200).json({ success: 0, msg: 'No fields to update.' });
    }

    await BlogModel.update(id, main_id, data);
    return res.status(200).json({ success: 1, msg: 'Blog post updated successfully.', data: { id, ...data } });
  } catch (er) {
    console.error('update blog:', er);
    return res.status(200).json(utility.catch_res(er));
  }
};

// DELETE /api/admin/blogs/:id  (protected)
exports.remove = async (req, res) => {
  try {
    const main_id = req.decoded.main_id;
    const { id } = req.params;

    const existing = await BlogModel.getById(id, main_id);
    if (!existing) return res.status(200).json({ success: 0, msg: 'Blog post not found.' });

    if (existing.image) {
      fs.unlink(path.join(__dirname, '..', 'upload', 'blog', existing.image), () => {});
    }

    await BlogModel.remove(id, main_id);
    return res.status(200).json({ success: 1, msg: 'Blog post deleted successfully.' });
  } catch (er) {
    console.error('remove blog:', er);
    return res.status(200).json(utility.catch_res(er));
  }
};
