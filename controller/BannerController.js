const BannerModel = require('../model/BannerModel');
const utility = require('../utility/utility');
const fs = require('fs');
const path = require('path');

// GET /api/banners  (public)
exports.getAll = async (req, res) => {
  try {
    const main_id = req.query.main_id;
    if (!main_id) return res.status(200).json({ success: 0, msg: 'main_id is required.' });

    const data = await BannerModel.getAll(main_id);
    return res.status(200).json({ success: 1, msg: 'Banners fetched.', data });
  } catch (er) {
    console.error('getAll banners:', er);
    return res.status(200).json(utility.catch_res(er));
  }
};

// GET /api/admin/banners  (protected)
exports.getAllAdmin = async (req, res) => {
  try {
    const main_id = req.decoded.main_id;
    const data = await BannerModel.getAllAdmin(main_id);
    return res.status(200).json({ success: 1, msg: 'Banners fetched.', data });
  } catch (er) {
    console.error('getAllAdmin banners:', er);
    return res.status(200).json(utility.catch_res(er));
  }
};

// POST /api/admin/banners  (protected)
exports.create = async (req, res) => {
  try {
    const main_id = req.decoded.main_id;
    const { title, subtitle, description, cta_text, cta_link, sort_order, status } = req.body;

    if (!title) {
      return res.status(200).json({ success: 0, msg: utility.errmsg(req, 'Title is required.') });
    }

    const data = {
      main_id,
      title,
      subtitle: subtitle || null,
      description: description || null,
      image: req.file ? req.file.filename : null,
      cta_text: cta_text || null,
      cta_link: cta_link || null,
      sort_order: sort_order || 0,
      status: status !== undefined ? status : 1,
    };

    const result = await BannerModel.create(data);
    return res.status(200).json({ success: 1, msg: 'Banner created successfully.', data: { id: result.insertId, ...data } });
  } catch (er) {
    console.error('create banner:', er);
    return res.status(200).json(utility.catch_res(er));
  }
};

// PUT /api/admin/banners/:id  (protected)
exports.update = async (req, res) => {
  try {
    const main_id = req.decoded.main_id;
    const { id } = req.params;

    const existing = await BannerModel.getById(id, main_id);
    if (!existing) {
      return res.status(200).json({ success: 0, msg: utility.errmsg(req, 'Banner not found.') });
    }

    const { title, subtitle, description, cta_text, cta_link, sort_order, status } = req.body;
    const data = {};
    if (title !== undefined) data.title = title;
    if (subtitle !== undefined) data.subtitle = subtitle;
    if (description !== undefined) data.description = description;
    if (cta_text !== undefined) data.cta_text = cta_text;
    if (cta_link !== undefined) data.cta_link = cta_link;
    if (sort_order !== undefined) data.sort_order = sort_order;
    if (status !== undefined) data.status = status;

    if (req.file) {
      // Delete old image
      if (existing.image) {
        fs.unlink(path.join(__dirname, '..', 'upload', 'banners', existing.image), () => {});
      }
      data.image = req.file.filename;
    }

    if (!Object.keys(data).length) {
      return res.status(200).json({ success: 0, msg: 'No fields to update.' });
    }

    await BannerModel.update(id, main_id, data);
    return res.status(200).json({ success: 1, msg: 'Banner updated successfully.', data: { id, ...data } });
  } catch (er) {
    console.error('update banner:', er);
    return res.status(200).json(utility.catch_res(er));
  }
};

// DELETE /api/admin/banners/:id  (protected)
exports.remove = async (req, res) => {
  try {
    const main_id = req.decoded.main_id;
    const { id } = req.params;

    const existing = await BannerModel.getById(id, main_id);
    if (!existing) {
      return res.status(200).json({ success: 0, msg: 'Banner not found.' });
    }

    if (existing.image) {
      fs.unlink(path.join(__dirname, '..', 'upload', 'banners', existing.image), () => {});
    }

    await BannerModel.remove(id, main_id);
    return res.status(200).json({ success: 1, msg: 'Banner deleted successfully.' });
  } catch (er) {
    console.error('remove banner:', er);
    return res.status(200).json(utility.catch_res(er));
  }
};
