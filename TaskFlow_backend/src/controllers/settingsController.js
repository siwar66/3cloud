const pool = require('../config/database');

const DEFAULTS = {
  theme:                 'system',
  density:               'comfortable',
  keyboardShortcuts:     true,
  notificationsEnabled:  true,
  language:              'en',
  dateFormat:            'MM/dd/yyyy',
  timeFormat:            '24h',
  defaultPriority:       'medium',
  taskViewMode:          'list',
  soundEnabled:          false,
  autoArchiveCompleted:  false,
  autoArchiveDays:       7,
  weekStartsOn:          1,
  workingDays:           [1, 2, 3, 4, 5],
  workingHoursStart:     '09:00',
  workingHoursEnd:       '18:00',
  reminderDefaults:      { enabled: false, minutesBefore: 30 },
  taskFilters:           { showCompleted: true, showArchived: false, defaultSort: 'createdAt', defaultSortOrder: 'desc' },
};

function formatSettings(row) {
  return {
    theme:                 row.theme,
    density:               row.density,
    keyboardShortcuts:     row.keyboard_shortcuts,
    notificationsEnabled:  row.notifications_enabled,
    language:              row.language,
    dateFormat:            row.date_format,
    timeFormat:            row.time_format,
    defaultPriority:       row.default_priority,
    taskViewMode:          row.task_view_mode,
    soundEnabled:          row.sound_enabled,
    autoArchiveCompleted:  row.auto_archive_completed,
    autoArchiveDays:       row.auto_archive_days,
    weekStartsOn:          row.week_starts_on,
    workingDays:           row.working_days,
    workingHoursStart:     row.working_hours_start,
    workingHoursEnd:       row.working_hours_end,
    reminderDefaults:      row.reminder_defaults,
    taskFilters:           row.task_filters,
  };
}

async function getSettings(req, res, next) {
  try {
    let result = await pool.query(
      'SELECT * FROM user_settings WHERE user_id = $1',
      [req.user.id]
    );
    if (!result.rows.length) {
      await pool.query('INSERT INTO user_settings (user_id) VALUES ($1)', [req.user.id]);
      result = await pool.query('SELECT * FROM user_settings WHERE user_id = $1', [req.user.id]);
    }
    res.json({ success: true, data: formatSettings(result.rows[0]) });
  } catch (err) {
    next(err);
  }
}

async function updateSettings(req, res, next) {
  try {
    const colMap = {
      theme:                'theme',
      density:              'density',
      keyboardShortcuts:    'keyboard_shortcuts',
      notificationsEnabled: 'notifications_enabled',
      language:             'language',
      dateFormat:           'date_format',
      timeFormat:           'time_format',
      defaultPriority:      'default_priority',
      taskViewMode:         'task_view_mode',
      soundEnabled:         'sound_enabled',
      autoArchiveCompleted: 'auto_archive_completed',
      autoArchiveDays:      'auto_archive_days',
      weekStartsOn:         'week_starts_on',
      workingDays:          'working_days',
      workingHoursStart:    'working_hours_start',
      workingHoursEnd:      'working_hours_end',
      reminderDefaults:     'reminder_defaults',
      taskFilters:          'task_filters',
    };

    const sets   = [];
    const params = [];
    let   idx    = 1;

    for (const [key, col] of Object.entries(colMap)) {
      if (key in req.body) {
        sets.push(`${col} = $${idx++}`);
        const val = req.body[key];
        params.push(typeof val === 'object' && val !== null ? JSON.stringify(val) : val);
      }
    }

    if (!sets.length) return res.status(400).json({ success: false, message: 'Nothing to update' });

    params.push(req.user.id);
    await pool.query(
      `INSERT INTO user_settings (user_id) VALUES ($${idx})
       ON CONFLICT (user_id) DO UPDATE SET ${sets.join(', ')}`,
      [...params.slice(0, idx - 1), req.user.id]
    );

    // re-read and return
    const result = await pool.query('SELECT * FROM user_settings WHERE user_id = $1', [req.user.id]);
    res.json({ success: true, data: formatSettings(result.rows[0]) });
  } catch (err) {
    next(err);
  }
}

async function resetSettings(req, res, next) {
  try {
    await pool.query('DELETE FROM user_settings WHERE user_id = $1', [req.user.id]);
    await pool.query('INSERT INTO user_settings (user_id) VALUES ($1)', [req.user.id]);
    const result = await pool.query('SELECT * FROM user_settings WHERE user_id = $1', [req.user.id]);
    res.json({ success: true, data: formatSettings(result.rows[0]) });
  } catch (err) {
    next(err);
  }
}

module.exports = { getSettings, updateSettings, resetSettings };
