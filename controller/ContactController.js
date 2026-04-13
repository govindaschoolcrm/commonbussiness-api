const ContactModel = require('../model/ContactModel');
const utility = require('../utility/utility');

// POST /api/contact  (public — submit contact form)
exports.submit = async (req, res) => {
  try {
    const { main_id, name, email, phone, subject, message } = req.body;

    if (!main_id || !name || !email || !message) {
      return res.status(200).json({ success: 0, msg: 'main_id, name, email, and message are required.' });
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(200).json({ success: 0, msg: 'Invalid email address.' });
    }

    const data = {
      main_id,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone || null,
      subject: subject || null,
      message: message.trim(),
      status: 'new',
    };

    const result = await ContactModel.create(data);
    return res.status(200).json({
      success: 1,
      msg: 'Your message has been sent successfully. We will get back to you shortly.',
      data: { id: result.insertId },
    });
  } catch (er) {
    console.error('submit contact:', er);
    return res.status(200).json(utility.catch_res(er));
  }
};

// GET /api/admin/contacts  (protected)
exports.getAll = async (req, res) => {
  try {
    const main_id = req.decoded.main_id;
    const { status, page = 1, limit = 20 } = req.query;

    const [data, total, unread] = await Promise.all([
      ContactModel.getAll(main_id, status || null, page, limit),
      ContactModel.countAll(main_id, status || null),
      ContactModel.getUnreadCount(main_id),
    ]);

    return res.status(200).json({
      success: 1,
      msg: 'Contacts fetched.',
      data,
      unread_count: unread,
      pagination: { total, page: Number(page), limit: Number(limit), totalPages: Math.ceil(total / limit) },
    });
  } catch (er) {
    console.error('getAll contacts:', er);
    return res.status(200).json(utility.catch_res(er));
  }
};

// GET /api/admin/contacts/:id  (protected)
exports.getById = async (req, res) => {
  try {
    const main_id = req.decoded.main_id;
    const { id } = req.params;

    const contact = await ContactModel.getById(id, main_id);
    if (!contact) return res.status(200).json({ success: 0, msg: 'Contact not found.' });

    // Auto-mark as read when viewed
    if (contact.status === 'new') {
      await ContactModel.updateStatus(id, main_id, 'read');
      contact.status = 'read';
    }

    return res.status(200).json({ success: 1, msg: 'Contact fetched.', data: contact });
  } catch (er) {
    console.error('getById contact:', er);
    return res.status(200).json(utility.catch_res(er));
  }
};

// PUT /api/admin/contacts/:id  (protected — update status)
exports.updateStatus = async (req, res) => {
  try {
    const main_id = req.decoded.main_id;
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['new', 'read', 'replied', 'archived'];
    if (!status || !validStatuses.includes(status)) {
      return res.status(200).json({ success: 0, msg: `status must be one of: ${validStatuses.join(', ')}` });
    }

    const existing = await ContactModel.getById(id, main_id);
    if (!existing) return res.status(200).json({ success: 0, msg: 'Contact not found.' });

    const replied_at = status === 'replied' ? new Date() : null;
    await ContactModel.updateStatus(id, main_id, status, replied_at);

    return res.status(200).json({ success: 1, msg: 'Contact status updated.', data: { id, status } });
  } catch (er) {
    console.error('updateStatus contact:', er);
    return res.status(200).json(utility.catch_res(er));
  }
};

// DELETE /api/admin/contacts/:id  (protected)
exports.remove = async (req, res) => {
  try {
    const main_id = req.decoded.main_id;
    const { id } = req.params;

    const existing = await ContactModel.getById(id, main_id);
    if (!existing) return res.status(200).json({ success: 0, msg: 'Contact not found.' });

    await ContactModel.remove(id, main_id);
    return res.status(200).json({ success: 1, msg: 'Contact deleted successfully.' });
  } catch (er) {
    console.error('remove contact:', er);
    return res.status(200).json(utility.catch_res(er));
  }
};
