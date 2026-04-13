const AboutModel = require('../model/AboutModel');
const utility = require('../utility/utility');
const fs = require('fs');
const path = require('path');

// GET /api/about  (public)
exports.get = async (req, res) => {
  try {
    const main_id = req.query.main_id;
    if (!main_id) return res.status(200).json({ success: 0, msg: 'main_id is required.' });

    const data = await AboutModel.getByMainId(main_id);
    return res.status(200).json({ success: 1, msg: 'About section fetched.', data });
  } catch (er) {
    console.error('get about:', er);
    return res.status(200).json(utility.catch_res(er));
  }
};

// POST /api/admin/about  (protected) — upsert
exports.upsert = async (req, res) => {
  try {
    const main_id = req.decoded.main_id;
    const {
      heading, subheading, description, description2,
      stats_clients, stats_projects, stats_years, stats_countries,
      cta_text, cta_link,
    } = req.body;

    const existing = await AboutModel.getByMainId(main_id);

    const data = {
      heading: heading || null,
      subheading: subheading || null,
      description: description || null,
      description2: description2 || null,
      stats_clients: stats_clients || 0,
      stats_projects: stats_projects || 0,
      stats_years: stats_years || 0,
      stats_countries: stats_countries || 0,
      cta_text: cta_text || null,
      cta_link: cta_link || null,
    };

    if (req.file) {
      // Delete old image if update
      if (existing && existing.image) {
        fs.unlink(path.join(__dirname, '..', 'upload', 'images', existing.image), () => {});
      }
      data.image = req.file.filename;
    }

    if (existing) {
      await AboutModel.update(existing.id, main_id, data);
      return res.status(200).json({ success: 1, msg: 'About section updated successfully.', data: { id: existing.id, ...data } });
    } else {
      data.main_id = main_id;
      const result = await AboutModel.create(data);
      return res.status(200).json({ success: 1, msg: 'About section created successfully.', data: { id: result.insertId, ...data } });
    }
  } catch (er) {
    console.error('upsert about:', er);
    return res.status(200).json(utility.catch_res(er));
  }
};
