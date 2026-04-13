const SettingsModel = require('../model/SettingsModel');
const utility = require('../utility/utility');

// GET /api/settings  (public)
exports.get = async (req, res) => {
  try {
    const { main_id } = req.query;
    if (!main_id) return res.status(200).json({ success: 0, msg: 'main_id is required.' });

    const data = await SettingsModel.getByMainId(main_id);
    if (!data) return res.status(200).json({ success: 0, msg: 'Settings not found.' });

    // Return only public-safe fields
    const publicData = {
      theme: data.theme,
      primary_color: data.primary_color,
      whatsapp_number: data.whatsapp_number,
      contact_email: data.contact_email,
      contact_phone: data.contact_phone,
      contact_address: data.contact_address,
      facebook_url: data.facebook_url,
      twitter_url: data.twitter_url,
      linkedin_url: data.linkedin_url,
      instagram_url: data.instagram_url,
      youtube_url: data.youtube_url,
      meta_title: data.meta_title,
      meta_description: data.meta_description,
      business_name: data.business_name,
      company_logo: data.company_logo,
    };

    return res.status(200).json({ success: 1, msg: 'Settings fetched.', data: publicData });
  } catch (er) {
    console.error('get settings:', er);
    return res.status(200).json(utility.catch_res(er));
  }
};

// GET /api/admin/settings  (protected — full settings)
exports.getAdmin = async (req, res) => {
  try {
    const main_id = req.decoded.main_id;
    const data = await SettingsModel.getByMainId(main_id);
    if (!data) return res.status(200).json({ success: 0, msg: 'Settings not found.' });

    return res.status(200).json({ success: 1, msg: 'Settings fetched.', data });
  } catch (er) {
    console.error('getAdmin settings:', er);
    return res.status(200).json(utility.catch_res(er));
  }
};

// PUT /api/admin/settings  (protected — upsert)
exports.update = async (req, res) => {
  try {
    const main_id = req.decoded.main_id;
    const {
      theme, primary_color,
      whatsapp_number, contact_email, contact_phone, contact_address,
      facebook_url, twitter_url, linkedin_url, instagram_url, youtube_url,
      meta_title, meta_description,
      // Main table fields
      business_name, owner_name, owner_phone, address,
    } = req.body;

    // Validate theme
    const validThemes = ['white-blue', 'gray-red'];
    if (theme && !validThemes.includes(theme)) {
      return res.status(200).json({ success: 0, msg: `theme must be one of: ${validThemes.join(', ')}` });
    }

    const existing = await SettingsModel.getByMainId(main_id);

    const settingsData = {};
    if (theme !== undefined) settingsData.theme = theme;
    if (primary_color !== undefined) settingsData.primary_color = primary_color;
    if (whatsapp_number !== undefined) settingsData.whatsapp_number = whatsapp_number;
    if (contact_email !== undefined) settingsData.contact_email = contact_email;
    if (contact_phone !== undefined) settingsData.contact_phone = contact_phone;
    if (contact_address !== undefined) settingsData.contact_address = contact_address;
    if (facebook_url !== undefined) settingsData.facebook_url = facebook_url;
    if (twitter_url !== undefined) settingsData.twitter_url = twitter_url;
    if (linkedin_url !== undefined) settingsData.linkedin_url = linkedin_url;
    if (instagram_url !== undefined) settingsData.instagram_url = instagram_url;
    if (youtube_url !== undefined) settingsData.youtube_url = youtube_url;
    if (meta_title !== undefined) settingsData.meta_title = meta_title;
    if (meta_description !== undefined) settingsData.meta_description = meta_description;

    // Update main table fields if provided
    const mainData = {};
    if (business_name !== undefined) mainData.business_name = business_name;
    if (owner_name !== undefined) mainData.owner_name = owner_name;
    if (owner_phone !== undefined) mainData.owner_phone = owner_phone;
    if (address !== undefined) mainData.address = address;

    if (Object.keys(mainData).length) {
      await SettingsModel.updateMainInfo(main_id, mainData);
    }

    if (existing) {
      if (Object.keys(settingsData).length) {
        await SettingsModel.update(existing.id, main_id, settingsData);
      }
    } else {
      settingsData.main_id = main_id;
      await SettingsModel.create(settingsData);
    }

    const updated = await SettingsModel.getByMainId(main_id);
    return res.status(200).json({ success: 1, msg: 'Settings updated successfully.', data: updated });
  } catch (er) {
    console.error('update settings:', er);
    return res.status(200).json(utility.catch_res(er));
  }
};
