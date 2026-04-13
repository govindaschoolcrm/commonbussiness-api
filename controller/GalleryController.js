const GalleryModel = require('../model/GalleryModel');
const utility = require('../utility/utility');
const fs = require('fs');
const path = require('path');

// GET /api/gallery  (public)
exports.getAll = async (req, res) => {
  try {
    const { main_id, category } = req.query;
    if (!main_id) return res.status(200).json({ success: 0, msg: 'main_id is required.' });

    const items = await GalleryModel.getAll(main_id, category || null);
    const categories = await GalleryModel.getCategories(main_id);
    return res.status(200).json({ success: 1, msg: 'Gallery fetched.', data: items, categories });
  } catch (er) {
    console.error('getAll gallery:', er);
    return res.status(200).json(utility.catch_res(er));
  }
};

// GET /api/admin/gallery  (protected)
exports.getAllAdmin = async (req, res) => {
  try {
    const main_id = req.decoded.main_id;
    const data = await GalleryModel.getAllAdmin(main_id);
    return res.status(200).json({ success: 1, msg: 'Gallery fetched.', data });
  } catch (er) {
    console.error('getAllAdmin gallery:', er);
    return res.status(200).json(utility.catch_res(er));
  }
};

// POST /api/admin/gallery  (protected — with file upload)
exports.create = async (req, res) => {
  try {
    const main_id = req.decoded.main_id;
    const { alt, category, sort_order, status, src } = req.body;

    // Accept either uploaded file OR external URL via src
    const imageSrc = req.file ? req.file.filename : (src || null);
    if (!imageSrc) {
      return res.status(200).json({ success: 0, msg: 'Image file or src URL is required.' });
    }

    const data = {
      main_id,
      src: req.file ? `${utility.getmediaurl('gallery')}${req.file.filename}` : src,
      alt: alt || null,
      category: category || null,
      sort_order: sort_order || 0,
      status: status !== undefined ? status : 1,
    };

    // Store only filename if uploaded, full URL if external
    if (req.file) data._filename = req.file.filename;

    const dbData = {
      main_id,
      src: data.src,
      alt: data.alt,
      category: data.category,
      sort_order: data.sort_order,
      status: data.status,
    };

    const result = await GalleryModel.create(dbData);
    return res.status(200).json({ success: 1, msg: 'Gallery item added successfully.', data: { id: result.insertId, ...dbData } });
  } catch (er) {
    console.error('create gallery:', er);
    return res.status(200).json(utility.catch_res(er));
  }
};

// PUT /api/admin/gallery/:id  (protected)
exports.update = async (req, res) => {
  try {
    const main_id = req.decoded.main_id;
    const { id } = req.params;

    const existing = await GalleryModel.getById(id, main_id);
    if (!existing) {
      return res.status(200).json({ success: 0, msg: utility.errmsg(req, 'Gallery item not found.') });
    }

    const { alt, category, sort_order, status, src } = req.body;
    const data = {};
    if (alt !== undefined) data.alt = alt;
    if (category !== undefined) data.category = category;
    if (sort_order !== undefined) data.sort_order = sort_order;
    if (status !== undefined) data.status = status;

    if (req.file) {
      // Delete old file if it was an uploaded file (not external URL)
      const oldSrc = existing.src || '';
      if (oldSrc.includes('/upload/gallery/')) {
        const oldFile = oldSrc.split('/upload/gallery/').pop();
        fs.unlink(path.join(__dirname, '..', 'upload', 'gallery', oldFile), () => {});
      }
      data.src = `${utility.getmediaurl('gallery')}${req.file.filename}`;
    } else if (src !== undefined) {
      data.src = src;
    }

    if (!Object.keys(data).length) {
      return res.status(200).json({ success: 0, msg: 'No fields to update.' });
    }

    await GalleryModel.update(id, main_id, data);
    return res.status(200).json({ success: 1, msg: 'Gallery item updated successfully.', data: { id, ...data } });
  } catch (er) {
    console.error('update gallery:', er);
    return res.status(200).json(utility.catch_res(er));
  }
};

// DELETE /api/admin/gallery/:id  (protected)
exports.remove = async (req, res) => {
  try {
    const main_id = req.decoded.main_id;
    const { id } = req.params;

    const existing = await GalleryModel.getById(id, main_id);
    if (!existing) return res.status(200).json({ success: 0, msg: 'Gallery item not found.' });

    // Try to delete local file
    const src = existing.src || '';
    if (src.includes('/upload/gallery/')) {
      const filename = src.split('/upload/gallery/').pop();
      fs.unlink(path.join(__dirname, '..', 'upload', 'gallery', filename), () => {});
    }

    await GalleryModel.remove(id, main_id);
    return res.status(200).json({ success: 1, msg: 'Gallery item deleted successfully.' });
  } catch (er) {
    console.error('remove gallery:', er);
    return res.status(200).json(utility.catch_res(er));
  }
};
