const ServicesModel = require('../model/ServicesModel');
const utility = require('../utility/utility');
const fs = require('fs');
const path = require('path');

// GET /api/services  (public)
exports.getAll = async (req, res) => {
  try {
    const main_id = req.query.main_id;
    if (!main_id) return res.status(200).json({ success: 0, msg: 'main_id is required.' });

    const data = await ServicesModel.getAll(main_id);
    return res.status(200).json({ success: 1, msg: 'Services fetched.', data });
  } catch (er) {
    console.error('getAll services:', er);
    return res.status(200).json(utility.catch_res(er));
  }
};

// GET /api/services/:slug  (public)
exports.getBySlug = async (req, res) => {
  try {
    const main_id = req.query.main_id;
    const { slug } = req.params;
    if (!main_id) return res.status(200).json({ success: 0, msg: 'main_id is required.' });

    const data = await ServicesModel.getBySlug(slug, main_id);
    if (!data) return res.status(200).json({ success: 0, msg: 'Service not found.' });
    return res.status(200).json({ success: 1, msg: 'Service fetched.', data });
  } catch (er) {
    console.error('getBySlug service:', er);
    return res.status(200).json(utility.catch_res(er));
  }
};

// GET /api/admin/services  (protected)
exports.getAllAdmin = async (req, res) => {
  try {
    const main_id = req.decoded.main_id;
    const data = await ServicesModel.getAllAdmin(main_id);
    return res.status(200).json({ success: 1, msg: 'Services fetched.', data });
  } catch (er) {
    console.error('getAllAdmin services:', er);
    return res.status(200).json(utility.catch_res(er));
  }
};

// POST /api/admin/services  (protected)
exports.create = async (req, res) => {
  try {
    const main_id = req.decoded.main_id;
    const { title, slug: rawSlug, short_description, full_description, icon, features, benefits, process_steps, sort_order, status } = req.body;

    if (!title) {
      return res.status(200).json({ success: 0, msg: utility.errmsg(req, 'Title is required.') });
    }

    const slug = rawSlug ? utility.generateSlug(rawSlug) : utility.generateSlug(title);
    const slugExists = await ServicesModel.checkSlugExists(slug, main_id);
    if (slugExists) {
      return res.status(200).json({ success: 0, msg: utility.errmsg(req, 'A service with this slug already exists.') });
    }

    const data = {
      main_id,
      slug,
      title,
      short_description: short_description || null,
      full_description: full_description || null,
      image: req.file ? req.file.filename : null,
      icon: icon || null,
      features: features ? JSON.stringify(features) : null,
      benefits: benefits ? JSON.stringify(benefits) : null,
      process_steps: process_steps ? JSON.stringify(process_steps) : null,
      sort_order: sort_order || 0,
      status: status !== undefined ? status : 1,
    };

    const result = await ServicesModel.create(data);
    return res.status(200).json({ success: 1, msg: 'Service created successfully.', data: { id: result.insertId, ...data } });
  } catch (er) {
    console.error('create service:', er);
    return res.status(200).json(utility.catch_res(er));
  }
};

// PUT /api/admin/services/:id  (protected)
exports.update = async (req, res) => {
  try {
    const main_id = req.decoded.main_id;
    const { id } = req.params;

    const existing = await ServicesModel.getById(id, main_id);
    if (!existing) {
      return res.status(200).json({ success: 0, msg: utility.errmsg(req, 'Service not found.') });
    }

    const { title, slug: rawSlug, short_description, full_description, icon, features, benefits, process_steps, sort_order, status } = req.body;
    const data = {};

    if (title !== undefined) data.title = title;
    if (short_description !== undefined) data.short_description = short_description;
    if (full_description !== undefined) data.full_description = full_description;
    if (icon !== undefined) data.icon = icon;
    if (sort_order !== undefined) data.sort_order = sort_order;
    if (status !== undefined) data.status = status;
    if (features !== undefined) data.features = JSON.stringify(features);
    if (benefits !== undefined) data.benefits = JSON.stringify(benefits);
    if (process_steps !== undefined) data.process_steps = JSON.stringify(process_steps);

    if (rawSlug !== undefined) {
      const slug = utility.generateSlug(rawSlug);
      const slugExists = await ServicesModel.checkSlugExists(slug, main_id, id);
      if (slugExists) {
        return res.status(200).json({ success: 0, msg: utility.errmsg(req, 'A service with this slug already exists.') });
      }
      data.slug = slug;
    }

    if (req.file) {
      if (existing.image) {
        fs.unlink(path.join(__dirname, '..', 'upload', 'services', existing.image), () => {});
      }
      data.image = req.file.filename;
    }

    if (!Object.keys(data).length) {
      return res.status(200).json({ success: 0, msg: 'No fields to update.' });
    }

    await ServicesModel.update(id, main_id, data);
    return res.status(200).json({ success: 1, msg: 'Service updated successfully.', data: { id, ...data } });
  } catch (er) {
    console.error('update service:', er);
    return res.status(200).json(utility.catch_res(er));
  }
};

// DELETE /api/admin/services/:id  (protected)
exports.remove = async (req, res) => {
  try {
    const main_id = req.decoded.main_id;
    const { id } = req.params;

    const existing = await ServicesModel.getById(id, main_id);
    if (!existing) {
      return res.status(200).json({ success: 0, msg: 'Service not found.' });
    }

    if (existing.image) {
      fs.unlink(path.join(__dirname, '..', 'upload', 'services', existing.image), () => {});
    }

    await ServicesModel.remove(id, main_id);
    return res.status(200).json({ success: 1, msg: 'Service deleted successfully.' });
  } catch (er) {
    console.error('remove service:', er);
    return res.status(200).json(utility.catch_res(er));
  }
};
