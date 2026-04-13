const TestimonialsModel = require('../model/TestimonialsModel');
const utility = require('../utility/utility');
const fs = require('fs');
const path = require('path');

// GET /api/testimonials  (public)
exports.getAll = async (req, res) => {
  try {
    const main_id = req.query.main_id;
    if (!main_id) return res.status(200).json({ success: 0, msg: 'main_id is required.' });

    const data = await TestimonialsModel.getAll(main_id);
    return res.status(200).json({ success: 1, msg: 'Testimonials fetched.', data });
  } catch (er) {
    console.error('getAll testimonials:', er);
    return res.status(200).json(utility.catch_res(er));
  }
};

// GET /api/admin/testimonials  (protected)
exports.getAllAdmin = async (req, res) => {
  try {
    const main_id = req.decoded.main_id;
    const data = await TestimonialsModel.getAllAdmin(main_id);
    return res.status(200).json({ success: 1, msg: 'Testimonials fetched.', data });
  } catch (er) {
    console.error('getAllAdmin testimonials:', er);
    return res.status(200).json(utility.catch_res(er));
  }
};

// POST /api/admin/testimonials  (protected)
exports.create = async (req, res) => {
  try {
    const main_id = req.decoded.main_id;
    const { name, position, company, quote, rating, video_url, video_thumbnail, sort_order, status } = req.body;

    if (!name || !quote) {
      return res.status(200).json({ success: 0, msg: utility.errmsg(req, 'Name and quote are required.') });
    }

    const data = {
      main_id,
      name,
      position: position || null,
      company: company || null,
      quote,
      avatar: req.file ? req.file.filename : null,
      rating: rating || 5,
      video_url: video_url || null,
      video_thumbnail: video_thumbnail || null,
      sort_order: sort_order || 0,
      status: status !== undefined ? status : 1,
    };

    const result = await TestimonialsModel.create(data);
    return res.status(200).json({ success: 1, msg: 'Testimonial created successfully.', data: { id: result.insertId, ...data } });
  } catch (er) {
    console.error('create testimonial:', er);
    return res.status(200).json(utility.catch_res(er));
  }
};

// PUT /api/admin/testimonials/:id  (protected)
exports.update = async (req, res) => {
  try {
    const main_id = req.decoded.main_id;
    const { id } = req.params;

    const existing = await TestimonialsModel.getById(id, main_id);
    if (!existing) {
      return res.status(200).json({ success: 0, msg: utility.errmsg(req, 'Testimonial not found.') });
    }

    const { name, position, company, quote, rating, video_url, video_thumbnail, sort_order, status } = req.body;
    const data = {};
    if (name !== undefined) data.name = name;
    if (position !== undefined) data.position = position;
    if (company !== undefined) data.company = company;
    if (quote !== undefined) data.quote = quote;
    if (rating !== undefined) data.rating = rating;
    if (video_url !== undefined) data.video_url = video_url;
    if (video_thumbnail !== undefined) data.video_thumbnail = video_thumbnail;
    if (sort_order !== undefined) data.sort_order = sort_order;
    if (status !== undefined) data.status = status;

    if (req.file) {
      if (existing.avatar) {
        fs.unlink(path.join(__dirname, '..', 'upload', 'avatars', existing.avatar), () => {});
      }
      data.avatar = req.file.filename;
    }

    if (!Object.keys(data).length) {
      return res.status(200).json({ success: 0, msg: 'No fields to update.' });
    }

    await TestimonialsModel.update(id, main_id, data);
    return res.status(200).json({ success: 1, msg: 'Testimonial updated successfully.', data: { id, ...data } });
  } catch (er) {
    console.error('update testimonial:', er);
    return res.status(200).json(utility.catch_res(er));
  }
};

// DELETE /api/admin/testimonials/:id  (protected)
exports.remove = async (req, res) => {
  try {
    const main_id = req.decoded.main_id;
    const { id } = req.params;

    const existing = await TestimonialsModel.getById(id, main_id);
    if (!existing) return res.status(200).json({ success: 0, msg: 'Testimonial not found.' });

    if (existing.avatar) {
      fs.unlink(path.join(__dirname, '..', 'upload', 'avatars', existing.avatar), () => {});
    }

    await TestimonialsModel.remove(id, main_id);
    return res.status(200).json({ success: 1, msg: 'Testimonial deleted successfully.' });
  } catch (er) {
    console.error('remove testimonial:', er);
    return res.status(200).json(utility.catch_res(er));
  }
};
